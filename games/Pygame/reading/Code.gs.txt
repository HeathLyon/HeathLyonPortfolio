/** THE LAST SQUARE: paste into Extensions > Apps Script in your Google Sheet.
 * Run setup() once in the editor, then deploy as a Web app:
 * Execute as: Me. Who has access: Anyone. Use the /exec deployment URL.
 */
const SHEET_NAME = 'LastSquareScores';
const MIN_SCORE = 500; // Match MIN_SUBMIT_SCORE in settings.py.
const GAME_BUILD = 'last-square-v0.1';
const HEADERS = ['Round ID','Name','Score','Seconds','Kills','Ending','Date','Build'];

function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error('Open this script from your Google Sheet first.');
  PropertiesService.getScriptProperties().setProperty('LAST_SQUARE_SHEET_ID',book.getId());
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = book.insertSheet(SHEET_NAME);
  if (!sheet.getLastRow()) sheet.getRange(1,1,1,HEADERS.length).setValues([HEADERS]);
  const current = sheet.getRange(1,1,1,HEADERS.length).getValues()[0];
  if (JSON.stringify(current) !== JSON.stringify(HEADERS)) throw new Error('This tab has different headers. Choose a new SHEET_NAME.');
  sheet.setFrozenRows(1);
  CacheService.getScriptCache().remove('last-square-top-v1');
  console.log('Ready. Deploy this project as a Web app, then copy its /exec URL.');
}

function scoreSheet() {
  const id = PropertiesService.getScriptProperties().getProperty('LAST_SQUARE_SHEET_ID');
  if (!id) throw new Error('Run setup() in the Apps Script editor first.');
  const sheet = SpreadsheetApp.openById(id).getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Score tab is missing. Run setup() again.');
  return sheet;
}

function topScores() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('last-square-top-v1');
  if (cached) return JSON.parse(cached);
  const sheet = scoreSheet();
  const rows = sheet.getLastRow() > 1 ? sheet.getRange(2,1,sheet.getLastRow()-1,8).getValues() : [];
  const best = new Map();
  for (const row of rows) {
    if (row[7] !== GAME_BUILD || !Number.isFinite(Number(row[2])) || Number(row[2]) < MIN_SCORE) continue;
    const name = String(row[1]).trim();
    const key = name.toLowerCase();
    if (name && (!best.has(key) || Number(row[2]) > best.get(key).score)) best.set(key,{name:name,score:Number(row[2])});
  }
  const result = Array.from(best.values()).sort((a,b)=>b.score-a.score || a.name.localeCompare(b.name)).slice(0,10);
  cache.put('last-square-top-v1',JSON.stringify(result),60);
  return result;
}

function validateScore(p) {
  if (!p || p.build !== GAME_BUILD) throw new Error('Unsupported game build.');
  if (!/^[a-f0-9-]{36}$/i.test(String(p.run_id || ''))) throw new Error('Missing round ID.');
  p.name = String(p.name || '').trim();
  if (!p.name || p.name.length > 16 || !/^[\p{L}\p{N} _-]+$/u.test(p.name)) throw new Error('Invalid player name.');
  if (!Number.isInteger(p.score) || p.score < MIN_SCORE || p.score > 1000000000) throw new Error('Score is below the qualifying level or invalid.');
  if (!Number.isInteger(p.seconds) || p.seconds < 0 || p.seconds > 86400) throw new Error('Invalid time.');
  if (!Number.isInteger(p.kills) || p.kills < 0 || p.kills > 1000000) throw new Error('Invalid kill count.');
  if (!['fallen','honor'].includes(p.ending)) throw new Error('Invalid ending.');
  return p;
}

function recordScore(payload) {
  const p = validateScore(payload);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) throw new Error('Town record is busy. Retry this score.');
  try {
    const sheet = scoreSheet();
    const last = sheet.getLastRow();
    const exists = last > 1 && sheet.getRange(2,1,last-1,1).createTextFinder(p.run_id).matchEntireCell(true).findNext();
    if (!exists) {
      sheet.appendRow([p.run_id,p.name,p.score,p.seconds,p.kills,p.ending,new Date(),p.build]);
      SpreadsheetApp.flush();
      CacheService.getScriptCache().remove('last-square-top-v1');
    }
    return {ok:true,scores:topScores(),minimum:MIN_SCORE};
  } finally {
    lock.releaseLock();
  }
}

function outputJSON(data, callback) {
  if (callback && !/^[A-Za-z_$][A-Za-z0-9_$]{0,120}$/.test(callback)) throw new Error('Invalid callback.');
  const text = JSON.stringify(data);
  return ContentService.createTextOutput(callback ? callback+'('+text+');' : text)
    .setMimeType(callback ? ContentService.MimeType.JAVASCRIPT : ContentService.MimeType.JSON);
}

function doGet(e) {
  const parameters = e && e.parameter || {};
  let data;
  try {
    data = {ok:true,scores:topScores(),minimum:MIN_SCORE};
  } catch (error) {
    data = {ok:false,error:String(error.message || error)};
  }
  // GET only reads; score writes are POST requests.
  return outputJSON(data,parameters.callback);
}

function doPost(e) {
  const parameters = e && e.parameter || {};
  let result;
  try {
    result = recordScore(JSON.parse(parameters.payload || '{}'));
  } catch (error) {
    result = {ok:false,error:String(error.message || error)};
  }
  if (parameters.transport !== 'frame') return outputJSON(result);
  // Reply to the game's window even when Google adds a nested sandbox iframe.
  const message = JSON.stringify({channel:'last-square',id:String(parameters.request_id || ''),result:result})
    .replace(/</g,'\\u003c').replace(/>/g,'\\u003e');
  const origin = /^https?:\/\/[^/]+$/.test(parameters.parent_origin || '') ? parameters.parent_origin : '*';
  const html = '<!doctype html><meta charset="utf-8"><script>'+
    'const message='+message+';const origin='+JSON.stringify(origin)+';'+
    'let target=window.parent;for(let i=0;i<10;i++){target.postMessage(message,origin);if(target===target.parent)break;target=target.parent;}'+
    '</script>Score recorded.';
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
