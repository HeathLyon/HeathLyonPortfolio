"""Local high scores and a quota-conscious Google Sheets connection.

Browser reads use JSONP. Browser writes use a hidden form and a confirmed
postMessage reply, avoiding Apps Script's cross-origin JSON POST limitations.
No Google login or credentials are included in the game.
"""

import asyncio
import importlib
import json
from pathlib import Path
import sys
import time
import uuid
import settings as C

IS_BROWSER = sys.platform == "emscripten"
LOCAL_KEY = "heathfpv-last-square-v1"
# Keep desktop saves outside the game folder so they are not packed for the web.
LOCAL_FILE = Path("unused-browser-save.json") if IS_BROWSER else Path.home()/"HeathFPV_LastSquare"/"scores.json"

BROWSER_BRIDGE = r"""
window.LastSquareSheets = {
  readScores: function* (url) {
    let result;
    const callback = 'LastSquare_' + Date.now() + '_' + Math.random().toString(36).slice(2);
    const script = document.createElement('script');
    const cleanup = () => {clearTimeout(timer); delete window[callback]; script.remove();};
    const timer = setTimeout(() => {
      result = JSON.stringify({ok:false,error:'Leaderboard request timed out.'}); cleanup();
    }, 25000);
    window[callback] = data => {result = JSON.stringify(data); cleanup();};
    script.onerror = () => {
      result = JSON.stringify({ok:false,error:'Could not load the leaderboard.'}); cleanup();
    };
    const target = new URL(url);
    target.searchParams.set('action','list');
    target.searchParams.set('callback',callback);
    target.searchParams.set('_',String(Date.now()));
    script.src = target.href;
    document.head.appendChild(script);
    while (result === undefined) yield;
    yield result;
  },
  submitScore: function* (url, payload) {
    let result;
    const id = 'ls_' + Date.now() + '_' + Math.random().toString(36).slice(2);
    const frame = document.createElement('iframe');
    const form = document.createElement('form');
    frame.name = id;
    frame.style.display = 'none';
    form.style.display = 'none';
    form.method = 'POST'; form.action = url; form.target = id;
    const cleanup = () => {
      clearTimeout(timer); window.removeEventListener('message', receive);
      form.remove(); frame.remove();
    };
    const receive = event => {
      const data = event.data;
      if (!data || data.channel !== 'last-square' || data.id !== id) return;
      result = JSON.stringify(data.result); cleanup();
    };
    const timer = setTimeout(() => {
      result = JSON.stringify({ok:false,error:'Score confirmation timed out. You can retry.'}); cleanup();
    }, 25000);
    window.addEventListener('message', receive);
    const fields = {payload:payload, transport:'frame', request_id:id, parent_origin:window.location.origin};
    for (const [name,value] of Object.entries(fields)) {
      const input = document.createElement('input');
      input.type='hidden'; input.name=name; input.value=value; form.appendChild(input);
    }
    document.body.appendChild(frame); document.body.appendChild(form);
    form.submit();
    while (result === undefined) yield;
    yield result;
  }
};
"""


def clean_name(name):
    return "".join(c for c in name if c.isalnum() or c in " _-")[:16]


def rank(rows):
    best = {}
    for row in rows:
        if not isinstance(row,dict):
            continue
        name, score = clean_name(str(row.get("name",""))).strip(), row.get("score")
        if not name or type(score) is not int or score < 0:
            continue
        key = name.casefold()
        if key not in best or score > best[key]["score"]:
            best[key] = {"name":name,"score":score}
    return sorted(best.values(),key=lambda row:(-row["score"],row["name"].casefold()))


async def request(action, payload=None):
    url = C.GOOGLE_SCRIPT_URL.strip()
    if IS_BROWSER:
        import platform
        platform.window.eval(BROWSER_BRIDGE)
        iterator = (platform.window.LastSquareSheets.submitScore(url,json.dumps(payload))
                    if action == "submit" else platform.window.LastSquareSheets.readScores(url))
        result = json.loads(str(await platform.jsiter(iterator)))
    else:
        def desktop_request():
            network = importlib.import_module("urllib.request")
            parse = importlib.import_module("urllib.parse")
            if action == "submit":
                body = parse.urlencode({"payload":json.dumps(payload)}).encode("utf-8")
                req = network.Request(url,data=body,headers={"Content-Type":"application/x-www-form-urlencoded"})
            else:
                req = network.Request(url+("&" if "?" in url else "?")+"action=list")
            with network.urlopen(req,timeout=25) as response:
                return json.loads(response.read().decode("utf-8"))
        result = await asyncio.to_thread(desktop_request)
    if not result.get("ok"):
        raise RuntimeError(result.get("error","Google Sheets did not accept the request."))
    return result


class ScoreStore:
    def __init__(self):
        self.local_rows, self.rows, self.pending = [], [], []
        self.last_name, self.message, self.error = "", "Scores save on this device.", ""
        self.shared, self.cache_time, self.cloud_rows = False, 0.0, []
        self.load()

    def load(self):
        try:
            if IS_BROWSER:
                from platform import window
                raw = window.localStorage.getItem(LOCAL_KEY)
                data = json.loads(str(raw)) if raw else {}
            else:
                data = json.loads(LOCAL_FILE.read_text(encoding="utf-8")) if LOCAL_FILE.exists() else {}
            self.local_rows = rank(data.get("scores",[]))[:100]
            self.rows = self.local_rows[:10]
            self.last_name = clean_name(str(data.get("last_name","")))
            self.pending = [p for p in data.get("pending",[]) if isinstance(p,dict) and "run_id" in p][-20:]
        except Exception:
            self.message = "Local scores could not be loaded."

    def persist(self):
        data = json.dumps({"scores":self.local_rows,"last_name":self.last_name,"pending":self.pending})
        try:
            if IS_BROWSER:
                from platform import window
                window.localStorage.setItem(LOCAL_KEY,data)
            else:
                LOCAL_FILE.parent.mkdir(parents=True,exist_ok=True)
                LOCAL_FILE.write_text(data,encoding="utf-8")
            return True
        except Exception:
            return False

    def accept_cloud(self, result):
        self.cloud_rows = rank(result.get("scores",[]))[:10]
        self.rows = self.cloud_rows
        self.shared, self.cache_time = True, time.monotonic()

    async def fetch(self):
        if self.cache_time and time.monotonic()-self.cache_time < C.LEADERBOARD_CACHE_SECONDS:
            self.rows, self.shared = self.cloud_rows, True
            return
        self.accept_cloud(await request("list"))

    async def finish(self, payload):
        self.error = ""
        self.last_name = payload["name"]
        self.local_rows = rank(self.local_rows+[payload])[:100]
        self.rows, self.shared = self.local_rows[:10], False
        saved = self.persist()
        if C.DEV_TOOLS:
            self.message = "Developer run saved locally. Online submission is disabled."
            return
        if not C.GOOGLE_SCRIPT_URL:
            self.message = "Saved on this device. Google Sheets is not connected." if saved else "Local saving is unavailable."
            return
        eligible = payload["score"] >= C.MIN_SUBMIT_SCORE
        try:
            if eligible:
                if not any(p["run_id"] == payload["run_id"] for p in self.pending):
                    self.pending = (self.pending+[payload])[-20:]
                    self.persist()
                result = await request("submit",payload)
                self.pending = [p for p in self.pending if p["run_id"] != payload["run_id"]]
                self.persist()
                self.accept_cloud(result)
                self.message = "Score saved to the shared town record."
            else:
                # No score POST below the threshold. Read at most once a minute.
                await self.fetch()
                self.message = f"Local score saved. Online qualifying score: {C.MIN_SUBMIT_SCORE}."
        except Exception as error:
            self.error = str(error)
            self.message = "Online record unavailable. Local score saved; R retries." if saved else "Online record unavailable. R retries."

    async def retry(self):
        if not C.GOOGLE_SCRIPT_URL or C.DEV_TOOLS:
            return
        self.error = ""
        try:
            for payload in list(self.pending)[:3]:
                if payload.get("score",0) < C.MIN_SUBMIT_SCORE:
                    self.pending.remove(payload)
                    self.persist()
                    continue
                result = await request("submit",payload)
                self.pending.remove(payload)
                self.persist()
                self.accept_cloud(result)
            if not self.shared:
                await self.fetch()
            self.message = "Shared record updated." if not self.pending else "Record updated. R retries remaining pending scores."
        except Exception as error:
            self.error = str(error)
            self.message = "Still offline. Your pending score can be retried with R."


def make_payload(name, world):
    return {"run_id":str(uuid.uuid4()),"name":clean_name(name).strip(),
            "score":int(world.score),"seconds":int(world.elapsed),"kills":world.kills,
            "ending":"honor" if world.score >= C.HONOR_SCORE else "fallen",
            "build":"last-square-v0.1"}
