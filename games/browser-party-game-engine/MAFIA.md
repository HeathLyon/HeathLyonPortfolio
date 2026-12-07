# Mafia: Final Letter — SDK component

4–12 players, one hidden traitor. The host should not participate using developer tools: the host browser is authoritative and knows all roles.

1. Each phone privately receives a role. The crew discusses aloud (or via an external voice call).
2. Everyone still active submits one anonymous ballot. Self-voting is disabled. A unique highest vote total ejects a player; ties or no votes eject nobody.
3. An ejected player has one opportunity to publish a written letter. Letters remain visible in the public archive. Betrayal victims do not get a letter.
4. If the traitor is still active and there are more than two active players, a fixed-duration blackout lets the traitor privately choose one victim. If no selection is made, the host chooses a random eligible victim. There is no early public reveal of the selection.
5. Repeat until the traitor is ejected (crew wins, after their letter window) or only the traitor and at most one crew member remain (traitor wins). All members of the winning faction, including eliminated crew, receive victory points.

## Rules

Edit `cartridges/mafia.bpge.json` and run `node tools/sync-cartridges.mjs` to regenerate the built-in registry. Alternatively select Mafia in the SDK Workshop, give it a new ID, and install/export your own cartridge. Existing V2 image assets and opening/ending art work as before.

| Field | Default | Valid range |
|---|---:|---:|
| discussionSeconds | 60 | 10–300 |
| voteSeconds | 25 | 5–120 |
| letterSeconds | 30 | 5–120 |
| betraySeconds | 20 | 5–120 |
| letterLimit | 240 | 1–500 |
| winPoints | 1000 | 0–10000 |

## Networking and implementation

`games/mafia/game.js` holds the host-authoritative state machine; `games/mafia/display.js` holds the shared-screen and phone UI. Actions use `{type:'input',action:'mafia',move:'vote'|'letter'|'betray',sequence,value}`. Targets are integer roster slots, not private connection tokens. Each action is validated against sender, phase, sequence, eligibility, deadline and duplicate submission. The host sends each phone its own private view. No arbitrary JavaScript from imported cartridges is run. This is a native SDK component, not generic scene commands.

A disconnected player can reconnect using their original browser session; time limits continue, and a host kick removes the player. If the traitor fails to select a victim the timeout fallback applies. Resetting the room starts fresh. Players must trust the host browser; developer tools can reveal roles. Keep other players from looking at phone screens. User letters are escaped as text but not automatically moderated.

## Local demo

Choose the Mafia floppy, then Local Demo and Start game. Five simulated players are added. Press Simulate phase to advance simulated voting, letters, betrayal and results. Live multiplayer still requires testing on the deployed HTTPS site.

Run `npm test` for engine tests and `node --check app.js` for syntax verification.
