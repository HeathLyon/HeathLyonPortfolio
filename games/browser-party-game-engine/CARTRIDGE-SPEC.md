# Browser Party Game Engine — Cartridge Specification v1

A cartridge is a UTF-8 JSON file, conventionally named `name.bpge.json`. It is a data-only game definition. No HTML, JavaScript, external assets, or executable code are supported. Only the host imports the file; other players join the normal room by QR or room code. Game state is sent to controllers by the existing engine. The cartridge is not uploaded to a public server or automatically distributed to other hosts.

## Required fields

- `format`: exactly `bpge-cartridge`
- `version`: integer `1`
- `id`: 1–48 lowercase letters/digits separated by single hyphens; unique in your library. Reimporting the same ID offers replacement.
- `title`: 1–48 characters
- `type`: `trivia`, `farm`, or `quip`

Optional fields: `description` (1–240 characters), `color` (green, purple, orange, blue, red, teal, pink, yellow, gray), `symbol` (1–4 characters), and `rules` (object). Unknown fields are discarded. Maximum file size: 256 KiB; up to 30 installed custom disks (browser storage quota can be smaller). No comments or trailing commas in JSON.

## Trivia

`questions` is required: 1–100 objects, each with `question` (1–250 characters), `options` (exactly four nonempty strings, each at most 100 characters), `correct` (zero-based integer 0–3), and optional `detail` (up to 300 characters). The questions are shuffled at game start. Optional integer rules:

| Field | Range | Default |
| --- | --- | --- |
| seconds | 5–60 | 20 |
| count | 1–number of questions | all |
| basePoints | 0–10000 | 500 |
| speedBonus | 0–10000 | 500 |

1–12 players; wrong answers score zero. Speed bonus decreases linearly with elapsed time. Example: `examples/trivia.bpge.json`.

## Farm defense

1–8 players; the engine provides movement, shooting, enemy spawns, cow abduction, scoring and wave progression. Configure the following integer rules:

| Field | Range | Default |
| --- | --- | --- |
| waves | 1–15 | 5 |
| cows | 2–10 | 6 |
| lives | 1–5 | 2 |
| difficulty | 1–5 | 2 |
| killPoints | 1–10000 | 100 |

Difficulty adjusts enemy movement speed; wave number increases enemy count and speed. Example: `examples/farm.bpge.json`.

## AI prompt

Create a valid Browser Party Game Engine cartridge as a UTF-8 JSON file, using the attached CARTRIDGE-SPEC.md. Use format bpge-cartridge, version 1, a unique lowercase-hyphen id, title, description, type, color, symbol, and valid rules. For trivia include 1–100 accurate questions with exactly four answer strings, zero-based correct indices and explanations. For farm configure the five integer rules within the allowed ranges. Output only valid JSON (no code fences, HTML, JavaScript, comments, or trailing commas). Verify every answer and rule. Do not invent unsupported game types or properties.

## Authoring and testing

1. Open the game engine and select Cartridge Workshop > Import cartridge, or Open creator to use the built-in editor.
2. The validated disk is inserted in the carousel. Select Local demo to test.
3. Export the JSON to share or back up. Each host must import it once on their own browser; players joining a room do not need it.
4. Use Create room and have phones scan the QR code. The host retains the simulation; direct multiplayer still depends on network compatibility.

## Custom mechanics / developer roadmap

Version 1 does not execute user scripts. A future developer SDK would require a versioned host/controller protocol, isolated execution, bounded CPU/memory, permission and message validation, and asset packaging. Developers can modify this open source project locally by registering trusted code in `engine/registry.js` and implementing matching display/controller logic in `app.js`. A public arbitrary-code plugin loader is not included.

## Quip Battle (V0.5)
Use `type: "quip"`, `prompts` (3–100 nonempty strings, each up to 250 characters), and `rules` with integer fields: `rounds` (1–5, default 2), `writeSeconds` (15–180, default 60), `voteSeconds` (5–90, default 20), `votePoints` (1–10000, default 500), `winBonus` (0–10000, default 500). Requires 3–12 players. Each player receives two prompts per round; a bank can repeat if exhausted. Answers are limited to 180 characters. Each eligible voter can vote once and cannot vote in their own matchup. Ties get no win bonus; a lone submitted answer receives the win bonus; two missing answers receive zero. See `examples/quip.bpge.json`. No executable code is accepted.

## Version 2 development SDK

Version 1 remains supported. For new cartridges with scene events, commands, embedded images, sprite skins and start/end panels, see [SDK.md](SDK.md).
