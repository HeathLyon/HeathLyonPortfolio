THE LAST SQUARE -- HEATH FPV -- v0.1

A shape-only, top-down last stand inspired by your Flatland siege idea.
This is a playable prototype with original placeholder conversations for you
to rewrite. Its balance is deliberately exposed in settings.py.

PLAY

Type a name and press Enter. Explore the town with WASD or arrow keys.
Aim with the mouse; hold left-click to fire. Friendly fire is disabled.
Click an elite square, or its colored status box, to toggle FOLLOW / HOLD.
Held elites stay in their area and automatically fire at nearby triangles.
The four elites have separate health and stay dead for the rest of that run.
Ordinary squares are much slower and weaker. They cry out when threatened
and thank their defenders when a nearby threat is removed.

Press E near the square BATTERY console in the central plaza to toggle the
town defenses. They share 120 rounds, used only when a target is visible.
At full sustained fire that is roughly 19 seconds of support. There is no
refill in a normal run. Player and infantry ammunition is unlimited for now.

P or Escape pauses combat. M toggles music. The minimap shows the wider town.
Dialogue at the bottom continues during combat; pause if you need a moment.

Enemies arrive continuously. The master spawner replaces enemies below a
minimum count and sends extra reinforcements at a configurable interval.
Higher score stages introduce faster, heavier, and ranged triangles.

Points come from enemy kills by any defender, survival, houses still standing,
and rescuing threatened ordinary squares. Scores are saved when YOU die.
Enter no longer ends a round during gameplay.

The town is eventually lost: after six minutes, spreading fire starts taking
the remaining houses. Once the town is gone, the last stand wears defenders
down even if they manage to evade every triangle.

On death, the scene moves forward to the ruined town and unfolds slow text.
Space reveals the current line. Once the text finishes, Enter opens the record.
A score of 6,500 or more triggers the special respect scene: the triangles
halt, form a ring around the fallen defender, and lower their points.
The normal ending shows their advance continuing past the fallen square.
Enter from the record starts another stand with fresh allies and ammunition.

FILES TO EDIT

game/main.py       Name screen, input, drawing, ending, results and music hooks.
game/settings.py   Map objects, enemy types/stages, unit stats, battery, scores.
game/siege.py      Objects, pathfinding, automatic combat, damage, master spawner.
game/story.py      Conversations, panic/thanks text, both ending scripts.
game/scores.py     Local high scores and optional Google Sheets connection.

Start with EDITING_GUIDE.txt. The reading folder contains identical .py.txt
copies for reviewing and typing out, plus Code.gs.txt for the Google script.
Actual .py files are what Python runs. Keep those five Python files together.

RUN ON YOUR COMPUTER

Open a terminal inside the game folder (the folder containing main.py).

python -m pip install -r requirements.txt
python main.py

On your Windows installation, you can use the exact interpreter from earlier:

$gamePython = 'C:\Users\1EPIC\AppData\Local\Python\pythoncore-3.14-64\python.exe'
& $gamePython -m pip install -r requirements.txt
& $gamePython main.py

pygame-ce still imports as pygame. Use the same interpreter for installation
and running. If both pygame and pygame-ce were separately installed in one
environment, a fresh virtual environment avoids their files overlapping.

RUN IN THE BROWSER

From inside the game folder:

python -m pygbag .

Or, in that same PowerShell session:
& $gamePython -m pygbag .

Open http://localhost:8000, allow the runtime to load, then click to start.
Keep the terminal running. Ctrl+C stops the local server.

The prebuilt web folder contains the browser files generated for the default
configuration, with local saving enabled and no Google Sheet connected.
Copy ALL its contents into your website's games/pygame-test folder, commit,
and push to test that build at https://heathfpv.com/games/pygame-test/.
Keep the generated index.html inside the game folder, not at the site root.

AFTER EDITING: REBUILD THE WEBSITE VERSION

From inside the game folder:
python -m pygbag --build .

The resulting files are in game/build/web/. Copy all their contents into your
website's published game folder, replacing the previous generated files,
then commit and push. Refresh the web page with Ctrl+F5 if it shows old code.

To keep using your existing repo layout, put the files from game/ directly
inside games/Pygame/. Keep documentation, text copies and Google Apps Script
outside that Python game folder. Old server.py is not used by this version.

SCORES AND GOOGLE SHEETS

Without a deployed Apps Script URL, this version saves locally only.
Browser records use localStorage for the current website origin. Localhost
and heathfpv.com have separate local records; private browsing/site-data
clearing can remove them.
Desktop records are in your user folder under HeathFPV_LastSquare/scores.json.
The local record keeps the best score for up to 100 display names.

For the shared record, follow GOOGLE_SHEETS_SETUP.txt. No separate Render or
Python server is needed. You do need to create/authorize/deploy the script
in your own Google account; no Sheet has been created or connected for you.

Only scores of 500 or more are submitted by default. This threshold is checked
in Python BEFORE a submission request, and also checked by the Google script.
Lower scores are saved locally; a shared leaderboard read can still occur.
Leaderboard reads are cached for 60 seconds. One POST submits a qualifying
round and returns the updated top ten. Failed submissions retain their round
ID for a manual retry with R, so an accepted-but-unconfirmed round is not
duplicated. Up to 20 pending submissions are retained locally.

Names are display labels, not authenticated accounts. The public prototype
accepts client-supplied scores, as discussed. The shared record groups names
without distinguishing capitalization for ordinary Latin names.

YOUR MUSIC

Add siege.ogg, death.ogg and/or honor.ogg to game/assets/.
Change paths and volume in settings.py. Missing tracks are skipped.
Compose with MIDI, then export the sound to OGG for the browser. This game
does not contain a MIDI synthesizer. MUSIC.txt explains the optional filenames.

QUICKLY TEST THE ENDINGS

Set DEV_TOOLS = True in settings.py:
F7 adds 500 points; F8 ends the run; F9 refills the battery.
Try F8 below 6,500 points for the normal scene. Add enough with F7 and press
F8 again in a new run to see the respect scene. Space reveals each text line.
Developer runs never submit to Google Sheets. Set DEV_TOOLS = False before
publishing the real version. Rebuild the browser files after changing it.

VALIDATION AND LIMITS

Automated behavior checks cover cursor aiming, spawner floors/caps, cover,
navigation, hold/follow, ordinary-square disadvantage, rescues, finite ammo,
the collapse, both endings, score thresholds, caching and retry persistence.
Google Apps Script storage and response handlers were checked with mocked
Sheet services. A Pygbag web build was generated. This environment could not
launch a real browser, so full browser play and the live Google deployment
still need your test. No live Google Sheet was available for end-to-end testing.

Optional checks after installing pygame-ce:
python tests/test_game.py
node tests/test_apps_script.js

The prototype targets keyboard and mouse. It has no touch controls, multiplayer,
saved campaign progress, or finished story. Unit balance, enemy pressure and
story pacing are starting values, ready for your playtesting and edits.

OFFICIAL REFERENCES
https://pygame-web.github.io/wiki/pygbag/
https://pygame-web.github.io/wiki/pygbag-code/
https://developers.google.com/apps-script/guides/web
https://developers.google.com/apps-script/guides/content
