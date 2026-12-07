# Movie Showdown — plot challenge

V0.10 introduces a generic scene cartridge with 10 movie clues, one typed answer per player per question, 25-second guesses, 6-second answer reveals and 1,000 points per correct answer. The host may advance a scene early. No speed bonus or movie-bracket voting is included. 1–12 players, or Local Demo using Pilot Alpha. All plot wording is original; no movie posters or film audio are bundled.

The movie game contains no dedicated JavaScript game module. Its full content and flow live in `cartridges/movie-showdown.bpge.json`. Select the disk in the library, open Developer cartridge editor, then Load selected disk; change its ID and title to make a custom copy. Or choose Movie Showdown in the template menu. Export the JSON and share it with other V0.10 hosts. The V0.9 engine does not support the new `textEq` condition or deferred score option.

## Editing a round

Each `q1`–`q10` scene has the plot in `text`, the `seconds` timer and a single text control. In that control, each `textEq` comparison against `event.text` is an accepted title or alternate title. Keep the initial `matched=false` and the final conditional score so overlapping aliases cannot award multiple points. The `a1`–`a10` scenes display the answer and year; edit both when changing a movie. The reveal scene advances automatically after 6 seconds. Host can use Continue to advance immediately. The SDK supports 24 scenes per file; this game uses 21.

Two general-purpose SDK extensions:

- `if` operator `textEq`: Unicode NFKD normalization, accent stripping, case folding via lowercase, removal of whitespace and punctuation (keeps Unicode letters and numbers). Both operands must be nonempty strings after normalization. No typo or substring matching; add explicit alternate titles.
- `score` with `"defer":true`: accumulates points for the acting player privately on the host, commits on scene transition or `end`, and clears the queue. Existing `score` without `defer` still updates immediately. Public snapshots omit queued scores and the accepted answer is not shown until the reveal. As always, the host can inspect the authoritative state and cartridge source; this is not an anti-cheat system.

After editing the repository's stock JSON, regenerate the built-in catalog: `node tools/sync-cartridges.mjs`. Run `npm test`. Custom imports do not require a rebuild.
