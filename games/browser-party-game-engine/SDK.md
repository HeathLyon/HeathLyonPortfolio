# Browser Party Game Engine — Cartridge SDK 2.0

HeathFPV / V0.6. A cartridge is a portable, data-only JSON document. No executable JavaScript, HTML, external image URLs, Python or additional server is required to import it. The host runs game logic; the engine owns the room, QR code, controller connection, player identity, and scoreboard. Guests need only the ordinary game website. They do not download the cartridge.

## Quick start
1. Open the game library, then Developer cartridge editor > Open SDK editor.
2. Select a starter cartridge: Scenes, Trivia, Quip Battle or Defend the Farm. Load template. Edit the title, ID, and fields. For a native game, also use the existing visual Cartridge Workshop.
3. To include an image, select a small PNG/JPEG/WebP/GIF and enter an asset ID, then Embed image. Reference that ID in the cartridge fields below. Images are embedded inside the exported file. Start with tiny pixel art.
4. Validate & insert disk. Select Local demo to test. Scene games expose a working simulated Pilot Alpha controller on the host screen. Other demo players do not automatically execute custom scene controls.
5. Export JSON to share your `.bpge.json`. Other hosts import it using Import cartridge. Custom disks are saved in the local browser, not a public catalog. Storage may fill; always export a backup.

The SDK accepts existing version-1 trivia/farm/quip files. Load selected disk in the SDK editor to convert a legacy cartridge to version 2. The V1 visual editor remains available.

## Cartridge anatomy

| Field | Required | Meaning |
|---|---|---|
| format | yes | `bpge-cartridge` |
| version | yes | `2` (integer) |
| id | yes | unique lowercase ID, starts with a letter, up to 40 characters, letters/digits/hyphens |
| title | yes | game name, up to 48 characters |
| description | no | up to 240 characters; nonempty for native components |
| component | yes | `trivia`, `quip`, `farm`, `duel`, or `scenes` |
| color | no | green, purple, orange, blue, red, teal, pink, yellow, gray |
| symbol | no | up to 4 characters on floppy label |
| assets | no | object mapping asset IDs to raster data URLs |
| opening, ending | no | `{title, text, image}` panels on host lobby and results |
| rules | native | component-specific rules |
| questions, prompts | native | content bank for trivia/quip |
| skins | farm | image IDs for `background`, `ship`, `enemy`, `cow` |
| minPlayers, maxPlayers | scenes | 1–12, min <= max |
| start | scenes | initial scene ID |
| state | scenes | initial shared variables (string/number/boolean/null) |
| sprites | scenes | named sprite definitions |
| scenes | scenes | scene definitions and event-action lists |

`opening` and `ending` configure the common host lobby and results decoration. To create an interactive game intro or end sequence, use additional scenes and transition with `goto`/`end`. The built-in native components keep their proven special-purpose quiz, voting, and arcade interfaces and behavior; they do not execute arbitrary scene commands. In a scene cartridge every scene and control is declarative. All four native cartridge definitions are editable examples in `cartridges/`. Built-in games let the host override the existing lobby options; imported native cartridges lock the authored rules.

## Reusable components

- `trivia`: question bank (1–100 questions; `{question,options:[4 strings],correct:0..3,detail}`); `rules`: `count` (1–bank size), `seconds` (5–60), `basePoints` (0–10000), `speedBonus` (0–10000). One choice per eligible player, correct answer hidden until reveal. 1–12 players.
- `quip`: `prompts` (3–100 strings, max 250 each); `rules`: `rounds` (1–5), `writeSeconds` (15–180), `voteSeconds` (5–90), `votePoints` (1–10000), `winBonus` (0–10000). Two assignments per player per round, anonymous two-answer duels, no self-voting, points and bonus. 3–12 players.
- `farm`: `rules`: `waves` (1–15), `cows` (2–10), `lives` (1–5), `difficulty` (1–5), `killPoints` (1–10000). Native shooter behavior, movement/fire, enemy AI, collisions, team outcome. 1–8 players. Assign embedded image IDs through `skins` to override native renderer art. Collision bounds and physics remain native.
- `scenes`: build new mechanics with commands, scene events, buttons, text input, timers, sprites, scores and shared state. 1–12 players. The controller UI is generated from the cartridge's scene.

## Scene schema and event flow

Every scene supports `title`, `text`, optional `image` (background ID), `seconds` (0 or up to 300), `show` (array of state keys exposed on host/phones), `controls`, `onEnter`, `onTick`, `onTimeout`, `onAdvance`, and `collisions`.

- `onEnter`: executes once when a scene opens; create sprites and initialize state. `goto` is forbidden here to avoid chained recursion, but `end` is allowed.
- `onTick`: called at approximately 10 Hz when the tab is active; `event.dt` provides elapsed seconds capped at 0.25. This is a simple fixed-host scene runner, not a precision physics engine.
- `onTimeout`: required for timed scenes. Executes once when time expires.
- `onAdvance`: creates a host Continue button when nonempty. Use it for host-controlled progression.
- `controls`: array of `{id,label,type,once,actions}`. `type` is `button` (default) or `text` (max 180 characters). `once` defaults true per player/scene; false allows repeated inputs, limited to one accepted input per player per 80 ms. Control actions run on the host, not the phone. Stale scene inputs, unrecognized controls and disconnected players are rejected.
- `collisions`: array of `{a,b,actions}` where a and b are spawned instance IDs. First overlapping pair per tick executes actions (AABB collision). Collision repeats while overlap persists unless the cartridge changes state, moves/despawns a sprite or ends/transitions. No automatic physics response.

The scene playfield is 960×540 logical units. Sprite positions are center coordinates; movement is clamped to that playfield. Sprite definitions: `{w,h,color,image}`; w/h are integer sizes, color is `#RRGGBB`, image is optional asset ID. Each spawn names a distinct instance ID. Sprites reset on scene transition; shared variables and scores persist until the game resets. A host can reset the current game and scores or end the room using existing controls.

## Command reference

An action list is an array of command objects. Commands run in order until `goto` or `end`, which terminates the list. Unknown commands are rejected at validation time. Values can be string/number/boolean/null literals or a single `{"ref":"state.foo"}`, `{"ref":"event.text"}`, `{"ref":"event.dt"}`, `{"ref":"sprite.ship.x"}` (sprite properties x/y/vx/vy/w/h). Reference names are case-sensitive; missing values resolve to null. No expressions, functions, arbitrary property paths or player identity tokens are exposed.

| Command | Arguments | Example behavior |
|---|---|---|
| `set` | `key`, `value` | Set a shared variable |
| `add` | `key`, `value` | Add a number to a shared variable |
| `random` | `key`, `min`, `max` | Random integer in inclusive range (use min <= max) |
| `score` | `points` | Award/deduct points to submitting player, only during a controller action; scoreboard min 0 |
| `goto` | `scene` | Open another scene |
| `end` | `text` | End game and show final scoreboard with result text |
| `message` | `text` | Set a visible status message |
| `spawn` | `id`, `sprite`, `x`, `y` | Create or replace named sprite instance |
| `move` | `id`, `dx`, `dy` | Move instance by relative pixels |
| `velocity` | `id`, `vx`, `vy` | Set continuous velocity in logical pixels/sec |
| `despawn` | `id` | Remove named sprite instance |
| `if` | `op`, `left`, `right`, `then`, `else` | Conditional action lists; eq, ne, gt, gte, lt, lte |

Example button with score, movement and conditional win:

```json
{"id":"push","label":"PUSH","once":false,"actions":[
  {"cmd":"move","id":"ship","dx":50,"dy":0},
  {"cmd":"score","points":10},
  {"cmd":"add","key":"pushes","value":1},
  {"cmd":"if","op":"gte","left":{"ref":"state.pushes"},"right":10,
   "then":[{"cmd":"end","text":"Mission complete"}]}
]}
```

See `examples/target-rush.bpge.json` for a complete new game independent of the three native components, including introduction, controls, sprites, scores, collision, timeout and results.

## Image assets and constraints

Allowed raster URL patterns: `data:image/png;base64,...`, JPEG, WebP, GIF. No SVG, external URLs, HTML or executable content. Maximum cartridge size 256 KiB; up to 16 images, each up to 120,000 data-URL characters, combined <=180,000 characters. Use small compressed art, not large photos. Up to 24 scenes, 24 sprite definitions, 64 live sprites, 12 controls per scene, 12 collision rules, 32 initial state keys, 32 actions per list, depth <=4 and 128 executed commands per event. The validator bounds the input data and interpreter work; this is not a fully audited sandbox or malware scanner. Do not accept unknown executable files. Future audio and larger ZIP packs are separate SDK extensions.

## Developer extension workflow (trusted project source only)

- `sdk/commands.js`: command names, value/reference resolution, condition operators and runtime handler Map. To add a new command, add its name to `COMMANDS`, implement a bounded handler in `handlers` and define its strict parameter schema in `sdk/cartridge.js`'s `actions` switch. Add reference validation for cross-object IDs if applicable. Add tests before publishing. Unknown commands remain rejected until the engine supports them.
- `sdk/runtime.js`: scene lifecycle, action routing, time, velocity, collision, visibility and state snapshots.
- `sdk/display.js`: shared stage and controller renderer. Use safe text rendering; do not insert raw HTML from game data. Add new controller UI primitives by extending both validation and renderer, plus host-side input checks.
- `sdk/cartridge.js`: central validation and factory; built-in components are trusted JavaScript runtime modules. A future reusable genre component can be registered here and given its own safe configuration schema, renderer and controller adapter. No code is loaded from uploaded cartridges.
- `cartridges/*.bpge.json`: source manifests for the four stock games. After changing them, run `node tools/sync-cartridges.mjs` to regenerate the static module consumed by GitHub Pages. For additional stock disks, add manifest to generator and metadata to `engine/registry.js`; uploaded scene games automatically register with no source changes.
- `npm test`: Node's built-in test runner. No install needed. A new command should have a positive behavior test, malformed input rejection, bounds, and stale action/network behavior where relevant.

## AI prompt starter

"Create one valid `.bpge.json` for HeathFPV Browser Party Game Engine Cartridge SDK 2.0 using the supplied SDK.md and Target Rush example. Prefer component `scenes` for new mechanics, or `trivia`, `quip`, `farm` for their existing behaviors. Include a unique ID, title, description, opening and ending, game state, timers, controls, images only if supplied as valid small raster data URLs, sprites and actions as needed. Use only documented commands and fields. Check scene IDs and sprite IDs, make sure every timer has onTimeout, ensure the game has a reachable end condition, and return only JSON. Do not generate JavaScript, external dependencies, invented commands or external URLs."

## V0.6 limits

The native game components are migrated to a common cartridge factory and manifests, not rewritten using scene primitives. Native behavior is configurable but specialized; new scene games use the command runner. Generic scenes have shared state, not per-player variables or private prompt assignment; the native quip and quiz components handle their own private data. Generic controller actions are tap/text, not analog/hold; native farm has hold controls. Scene visuals are updated at roughly 10 Hz. No generic scene sound commands (Blade Rally has a host audio module), complex physics, drawing editor, dynamic code, public cartridge hosting, or arbitrary executable game upload yet. PeerJS signaling and WebRTC are inherited; connection reliability and actual QR scans still need live-device verification. No dedicated TURN relay is included.

## V0.7 motion controls

See [MOTION-SDK.md](MOTION-SDK.md) for Motion Lab, motion control type, gesture names and event references. Import `examples/motion-target.bpge.json` to test a motion-driven cartridge.

## V0.8 — Motion rally and reusable tournament / host audio

See [BLADE-RALLY.md](BLADE-RALLY.md) for the `duel` component rules, tournament behavior, local audio uploads and integration notes. `sdk/tournament.js` and `sdk/audio.js` are trusted runtime modules for future native components; they are not new generic scene commands.

## Mafia component

Set `component` to `mafia` in a V2 cartridge. See [MAFIA.md](MAFIA.md) for rules, private view contract and actions.

## V0.10 — text-answer games

`if` supports `textEq` in addition to the original operators. Compares two nonempty normalized strings, ignoring case, accents, spaces and punctuation. Add explicit aliases for alternate titles. `score` accepts optional boolean `defer`; when true the award remains private until the current scene exits (including `end`). No new native component is required. See [MOVIE-SHOWDOWN.md](MOVIE-SHOWDOWN.md) and `cartridges/movie-showdown.bpge.json` for a complete example.
