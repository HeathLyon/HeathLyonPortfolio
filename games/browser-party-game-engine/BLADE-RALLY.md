# Blade Rally — V0.8 development guide

A virtual sword-volleyball game for 2–12 players. Use small wrist movements, keep a firm grip on the phone, and maintain physical separation. Never swing toward another person. The touch button is always an alternative.

## How to play

1. Select the orange Blade Rally disk (009) and create a room. Players scan its QR invite or enter the room code.
2. The host can choose optional background music and return/point sound effects before pressing Start game. All files stay local to the host computer. Music loops; the built-in retro return/point tones are used when custom effects are absent. Volume and mute are available during play.
3. Two players compete per match. Other players watch. On a phone, enable motion and calibrate while holding still, or tap SWING. On iOS this normally requires a permission prompt; use HTTPS. Hold the phone comfortably and use a small wrist flick.
4. Characters move automatically toward the incoming ball. When HIT NOW lights up on the host or RETURN NOW appears on the phone, make a gesture or press SWING. The host checks the timing and sends a successful return over the net. A missed ball touches the ground and awards the other player a point. Consecutive returns accelerate the flight. The first to the configured point target wins the match.
5. Winners advance through a randomized single-elimination bracket. Non-power-of-two player counts get first-round byes; there are no dummy competitors. The final winner is named on the results screen. An offline contestant has 15 seconds to reconnect; after that an online opponent advances by forfeit. If both are unavailable, one bracket slot advances deterministically so the tournament does not hang; reset if needed.

## Local testing

Choose Local demo for a two-player match: Pilot Alpha (you) versus an AI pilot. Press Space or the on-screen SWING button. The AI sometimes misses. Use the real multiplayer room to test odd counts. Run `npm test` for the bracket/physics/scoring tests, and serve the directory using `py -m http.server 8000` to test the desktop UI. For real phone motion, publish over HTTPS and test QR joining, permissions and latency on actual devices.

## Configuration

Load Blade Rally in the SDK editor, or edit `cartridges/blade-rally.bpge.json` and run `node tools/sync-cartridges.mjs` to regenerate the built-in static registry. A custom cartridge can be imported directly with a new ID. Existing opening/ending image support remains available. Stick figures are drawn on canvas; customizable fighter sprite sheets are not implemented in this version.

| Rule | Default | Valid range |
|---|---:|---|
| `pointsToWin` | 3 | integer 1–15 |
| `flightSeconds` | 1.8 | 1.2–4 seconds |
| `hitWindow` | 0.52 | 0.25–1 seconds (also limited by flight fraction) |
| `minFlight` | 0.95 | 0.8–2 seconds, no larger than flightSeconds |
| `speedup` | 0.09 | 0–0.3 seconds per return |
| `winPoints` | 1000 | integer 0–10000 |
| `pointPoints` | 100 | integer 0–10000 |
| `soundEffects` | true | boolean; enables synthesized fallback effects |

Audio is selected using the lobby's file inputs, accepts browser-supported audio formats (MP3/WAV/OGG etc.) up to 50 MiB each, and does not get embedded in the 256 KiB cartridge. Reselect files after leaving the room or refreshing. Use audio you have permission to use. No background music is bundled.

## Runtime modules

- `sdk/tournament.js`: `Tournament(ids)`, `advance()`, `complete(winner, extra)`, `history`, `champion`. Reusable for other native 1v1 games.
- `sdk/audio.js`: `HostAudio.select(key,file)`, `start()`, `event({id,type})`, `sync()`, `stop()`, `clear()`. Local audio, no network transfer. Trusted engine code, not callable directly from uploaded JSON.
- `games/duel/game.js`: host-authoritative timing, procedural ball flight, scoring, cooldown, AI, and reconnect handling.
- `games/duel/display.js`: stick figure canvas and phone controller.

The motion sensor identifies gestures rather than measuring a physical sword collision. A swing is accepted by timing, not exact blade position or force. Character movement is automatic. Actual phone gesture thresholds and Internet latency still require real-device tuning. This is a native SDK component with a declarative cartridge, not a fully generic scene-command game.
