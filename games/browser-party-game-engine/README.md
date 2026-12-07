## V0.8 — Blade Rally

Fourth playable disk: 1v1 virtual sword volleyball for 2–12 players, randomized brackets with automatic byes, motion/touch returns and optional host music / sound effects. Two-player local demo with an AI opponent. See [BLADE-RALLY.md](BLADE-RALLY.md).

# Browser Party Game Engine V0.6 — Development SDK

HeathFPV's browser multiplayer arcade. Three-disk carousel, QR room invitations, host-authoritative WebRTC, phone controllers, built-in Trivia Terminal, Quip Battle and Defend the Farm, legacy visual cartridge workshop, and a new version-2 developer cartridge SDK with scene commands, image assets, sprites and lifecycle events.

## Install
Copy the entire `browser-party-game-engine` directory into the GitHub Pages publishing directory beside the HeathFPV homepage index.html. Replace the previous version of this folder only (keep other site folders). URL: `/browser-party-game-engine/`. If Pages publishes from `docs/`, copy it inside that directory. Commit and push. No npm build, Python server or Render deployment needed for GitHub Pages. PeerJS and QRCode libraries load from jsDelivr. The game uses PeerJS's signaling service; direct connections are not guaranteed on all networks, and there is no TURN fallback in this build.

## Local test
From this folder run `py -m http.server 8000` and open `http://localhost:8000/`. Use Local demo for offline host gameplay. Physical-phone QR joining must be tested on the deployed HTTPS site. Do not scan the localhost invite on a phone (localhost refers to the phone itself).

## Create games
Read [SDK.md](SDK.md) for the cartridge format and commands. Import `examples/target-rush.bpge.json` or load the same starter in the developer cartridge editor, then select Local demo. Native components have their full built-in rules in `cartridges/`. To alter the default manifests, run `node tools/sync-cartridges.mjs` after editing their JSON. The previous visual workshop and version-1 custom files remain supported; version-2 JSON files use the new SDK editor. Imported cartridges are data, never executable code. They are saved only on the current host's browser; export a backup.

## Tests
Run `npm test` (Node.js 18+). 20 unit tests cover the original game engine, native cartridges and the SDK runtime. A local Chromium inline harness tested importing and playing Target Rush from start through its collision ending and importing/starting the farm cartridge; normal HTTP navigation was blocked in the build environment. No live WebRTC or camera QR test was possible, and browser storage was simulated in the harness. The engine is a prototype, not a security-audited public execution platform.

## V0.7 — Motion Lab

Open Motion Lab from the library or `motion-lab.html`. Host a sensor room and scan its QR, or test locally / simulate on desktop. See MOTION-SDK.md for requirements and example cartridge. Existing games and cartridges are unchanged.

## V0.9 — Mafia: Final Letter

Added a 4–12 player social deduction component with private roles, ballots, final letters and betrayal. See [MAFIA.md](MAFIA.md).

## V0.10 Movie Showdown

Movie Showdown (disk 008) is now playable: 10 timed movie plots with typed titles, reveal scenes and deferred scores. See MOVIE-SHOWDOWN.md. This is a generic scene cartridge and is editable in the SDK workshop.
