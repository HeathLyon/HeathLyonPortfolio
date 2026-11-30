"""EDIT THIS FILE FIRST: map objects, units, enemy stages, scoring and music."""

TITLE = "THE LAST SQUARE"
WIDTH, HEIGHT, FPS = 1000, 700, 60
WORLD_WIDTH, WORLD_HEIGHT = 2200, 1800
PLAYER_START = (1100, 980)
PLAYER_HEALTH = 120
PLAYER_SPEED = 220              # Pixels per second, independent of FPS.
PLAYER_FIRE_INTERVAL = 0.16
PLAYER_DAMAGE = 24
PLAYER_BULLET_SPEED = 880

ELITE_HEALTH = 150
ELITE_SPEED = 187
ELITE_DAMAGE = 17
ELITE_FIRE_INTERVAL = 0.46
ELITE_RANGE = 420
ELITE_NAMES = ["North", "East", "South", "West"]
ELITE_COLORS = [(91, 226, 211), (116, 176, 255), (173, 200, 132), (206, 172, 239)]
FOLLOW_OFFSETS = [(-65, -65), (65, -65), (-65, 65), (65, 65)]

REGULAR_HEALTH = 34
REGULAR_SPEED = 48
REGULAR_DAMAGE = 6
REGULAR_FIRE_INTERVAL = 1.65
REGULAR_RANGE = 225
REGULAR_STARTS = [
    (650, 790), (1450, 790), (700, 1040), (1440, 1020),
    (960, 760), (1210, 1010), (1100, 1300), (1100, 460),
]

# MAP OBJECTS: x/y are the TOP LEFT; size makes a square. Add/copy entries.
# Houses can be destroyed; walls remain solid. Ruins become walkable.
MAP_OBJECTS = [
    {"kind": "house", "name": "Foundry",    "x": 740,  "y": 550,  "size": 120, "hp": 220},
    {"kind": "house", "name": "Archives",   "x": 1000, "y": 550,  "size": 120, "hp": 220},
    {"kind": "house", "name": "Infirmary",  "x": 1260, "y": 550,  "size": 120, "hp": 220},
    {"kind": "house", "name": "West Row",   "x": 500,  "y": 810,  "size": 120, "hp": 180},
    {"kind": "house", "name": "East Row",   "x": 1550, "y": 810,  "size": 120, "hp": 180},
    {"kind": "house", "name": "School",     "x": 740,  "y": 1120, "size": 120, "hp": 200},
    {"kind": "house", "name": "Market",     "x": 1000, "y": 1120, "size": 120, "hp": 200},
    {"kind": "house", "name": "Workshop",   "x": 1260, "y": 1120, "size": 120, "hp": 200},
    {"kind": "house", "name": "North Gate", "x": 400,  "y": 420,  "size": 100, "hp": 160},
    {"kind": "house", "name": "Watch",      "x": 1600, "y": 420,  "size": 100, "hp": 160},
    {"kind": "house", "name": "South Gate", "x": 400,  "y": 1300, "size": 100, "hp": 160},
    {"kind": "house", "name": "Last Light", "x": 1600, "y": 1300, "size": 100, "hp": 160},
    {"kind": "wall", "name": "", "x": 810,  "y": 810, "size": 44},
    {"kind": "wall", "name": "", "x": 1346, "y": 810, "size": 44},
    {"kind": "wall", "name": "", "x": 810,  "y": 980, "size": 44},
    {"kind": "wall", "name": "", "x": 1346, "y": 980, "size": 44},
]

DEFENSE_CONSOLE = (1100, 900)
DEFENSE_NODES = [(930, 760), (1270, 760), (930, 1040), (1270, 1040)]
DEFENSE_INTERACT_RANGE = 150
DEFENSE_AMMO = 120             # One shared magazine for all four emplacements.
DEFENSE_FIRE_INTERVAL = 0.16   # About 19 seconds of sustained firing.
DEFENSE_DAMAGE = 70
DEFENSE_RANGE = 650

# ENEMY TYPES: new stages can refer to any key in this dictionary.
ENEMY_TYPES = {
    "grunt":  {"hp": 48,  "speed": 82,  "damage": 13, "attack_every": 0.72, "size": 15, "points": 18, "color": (231, 104, 77)},
    "runner": {"hp": 32,  "speed": 136, "damage": 10, "attack_every": 0.60, "size": 12, "points": 24, "color": (248, 188, 87)},
    "brute":  {"hp": 170, "speed": 53,  "damage": 28, "attack_every": 1.05, "size": 24, "points": 65, "color": (189, 112, 175)},
    "archer": {"hp": 62,  "speed": 70,  "damage": 12, "attack_every": 1.80, "size": 16, "points": 40, "color": (239, 139, 68), "range": 310},
}

# MASTER SPAWNER: score selects the last matching stage. Enemies are continuous.
# min_enemies is replenished immediately; scheduled reinforcements add more.
# cap is a population ceiling. mix values are relative spawning weights.
SPAWN_STAGES = [
    {"score": 0,    "name": "FIRST CONTACT", "min_enemies": 8,  "cap": 20, "every": 3.5, "batch": 2, "mix": {"grunt": 1}},
    {"score": 250,  "name": "THE BREACH",    "min_enemies": 12, "cap": 28, "every": 2.8, "batch": 3, "mix": {"grunt": 7, "runner": 3}},
    {"score": 750,  "name": "CROSSFIRE",     "min_enemies": 18, "cap": 36, "every": 2.2, "batch": 3, "mix": {"grunt": 4, "runner": 3, "archer": 3}},
    {"score": 1600, "name": "NO RELIEF",     "min_enemies": 24, "cap": 44, "every": 1.8, "batch": 4, "mix": {"grunt": 3, "runner": 3, "archer": 2, "brute": 2}},
    {"score": 2800, "name": "LAST STAND",    "min_enemies": 30, "cap": 54, "every": 1.4, "batch": 5, "mix": {"grunt": 1, "runner": 3, "archer": 3, "brute": 3}},
]
HARD_ENEMY_CAP = 80
PRESSURE_START = 180          # Enemy health/damage/speed slowly grow after this.
TOWN_COLLAPSE_AT = 360        # Six minutes: the spreading fire makes the fall inevitable.
COLLAPSE_HOUSE_INTERVAL = 10  # Another building catches fire every ten seconds.
COLLAPSE_HOUSE_DAMAGE = 12    # Per second, to buildings already caught in the fire.
FINAL_ATTRITION_DAMAGE = 2   # Per second once every house has fallen; escalates.

SURVIVAL_POINTS_PER_SECOND = 1
HOUSE_BONUS_INTERVAL = 15
HOUSE_BONUS_EACH = 2
RESCUE_BONUS = 35
HONOR_SCORE = 6500            # Death at/above this score triggers the respect scene.

# GOOGLE SHEETS: paste the DEPLOYED APPS SCRIPT /exec URL, not the sheet URL.
GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxT7dFLv1P2V3J0BWPMKyR63zS3OHPr6NHbOP0N3xpB86qMXC4DqiYg-TteKb1LvMvI3g/exec"
MIN_SUBMIT_SCORE = 500        # Check here BEFORE making a submission request.
LEADERBOARD_CACHE_SECONDS = 60

# Optional music. Compose in MIDI, then export OGG for reliable browser playback.
# Missing files are silently skipped; the game runs without music.
MUSIC = {"siege": "assets/siege.ogg", "death": "assets/death.ogg", "honor": "assets/honor.ogg"}
MUSIC_VOLUME = 0.45

# Developer testing: F7 adds 500, F8 ends the run, F9 refills the battery.
# Online submission is automatically disabled when this is True.
DEV_TOOLS = False
