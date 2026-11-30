"""Original placeholder dialogue: replace these lines with your own story."""

INTRO = [
    ("North", "We hold the streets. You keep the town breathing."),
    ("You", "Four corners. One town. Stay with me."),
    ("West", "Until there is nowhere left to stand."),
]

# (minimum score, list of (speaker, text)). These never pause combat.
SCORE_DIALOGUE = [
    (250, [("East", "More at the boundary. They are learning our streets."), ("You", "Then we learn to hold them.")]),
    (750, [("South", "The small squares cannot keep up."), ("You", "We are not leaving them behind.")]),
    (1600, [("West", "No relief is coming, is it?"), ("You", "We are the relief.")]),
    (2500, [("North", "Look at them. Even their advance has changed."), ("You", "Make them remember this place.")]),
]

EVENT_DIALOGUE = {
    "battery_on": [("You", "Wake the town battery. Give us a little room."), ("East", "Make every round count. There is no second magazine.")],
    "battery_empty": [("South", "Battery empty."), ("You", "Then it is back to us.")],
    "first_house": [("West", "We lost a house."), ("You", "Not the people who made it home.")],
    "first_rescue": [("South", "They are still out there. They are still alive.")],
    "collapse": [("North", "Fire has crossed the outer lines."), ("You", "Keep them back. Give the town its last minutes.")],
    "town_lost": [("You", "The town is gone."), ("West", "Then we hold its name.")],
}

ALLY_FALLEN = [
    ("You", "{name}? {name}, answer me."),
    ("You", "Hold the line. We carry them with us."),
]

REGULAR_PANIC = ["Help!", "They are here!", "I cannot hold them!", "Please!", "Stay back!"]
REGULAR_THANKS = ["Thank you!", "You came back!", "I thought I was gone.", "Still standing!"]

# Slow text following death. The final scene is visual, then this text unfolds.
DEATH_LINES = [
    "The last shot vanished between the streets.",
    "The town did not fall all at once.",
    "It fell by a doorway. A name. A corner left unguarded.",
    "But for {seconds} seconds, you had made a place worth defending.",
    "And for those seconds, the town had stood.",
]
HONOR_LINES = [
    "When you fell, the advance stopped.",
    "One by one, the triangles lowered their points.",
    "No order had been given.",
    "Across the broken squares, they made a circle around you.",
    "The town was lost. Its defenders were not forgotten.",
    "Remember {name}. Remember the four corners.",
]


class Dialogue:
    """Small queue for conversations, shown while the simulation continues."""
    def __init__(self):
        self.queue = []
        self.current = None
        self.remaining = 0
        self.seen = set()

    def add(self, key, lines, urgent=False):
        if key not in self.seen:
            self.seen.add(key)
            if urgent:
                self.queue[0:0] = lines
                self.remaining = min(self.remaining,1.0)
            else:
                self.queue.extend(lines)

    def update(self, dt, living_speakers):
        self.remaining -= dt
        if self.remaining > 0:
            return
        self.current = None
        while self.queue:
            speaker, line = self.queue.pop(0)
            # An elite who died cannot deliver a later queued line.
            if speaker != "You" and speaker not in living_speakers:
                continue
            self.current = (speaker, line)
            self.remaining = max(4.0, min(7.0, len(line) / 12))
            break
