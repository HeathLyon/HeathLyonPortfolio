// Generated from JSON cartridges.
export default [
  {
    "format": "bpge-cartridge",
    "version": 2,
    "assets": {},
    "id": "trivia",
    "title": "Trivia Terminal",
    "description": "Science, space, history and random knowledge. Answer fast to earn bonus points.",
    "component": "trivia",
    "color": "green",
    "symbol": "?",
    "rules": {
      "count": 8,
      "seconds": 20,
      "basePoints": 500,
      "speedBonus": 500
    },
    "questions": [
      {
        "question": "Which planet has the shortest day?",
        "options": [
          "Earth",
          "Jupiter",
          "Mars",
          "Venus"
        ],
        "correct": 1,
        "detail": "Jupiter rotates in roughly 10 hours."
      },
      {
        "question": "What does FPV stand for?",
        "options": [
          "Fast Pilot Vehicle",
          "Flight Path Vector",
          "First Person View",
          "Full Power Voltage"
        ],
        "correct": 2,
        "detail": "First Person View lets pilots see through an onboard camera."
      },
      {
        "question": "What is the largest ocean on Earth?",
        "options": [
          "Atlantic",
          "Indian",
          "Arctic",
          "Pacific"
        ],
        "correct": 3,
        "detail": "The Pacific covers more area than all land on Earth combined."
      },
      {
        "question": "Which of these dinosaurs was a herbivore?",
        "options": [
          "Triceratops",
          "Velociraptor",
          "Allosaurus",
          "Tyrannosaurus"
        ],
        "correct": 0,
        "detail": "Triceratops ate plants."
      },
      {
        "question": "Which element has the chemical symbol W?",
        "options": [
          "Titanium",
          "Tungsten",
          "Tin",
          "Zinc"
        ],
        "correct": 1,
        "detail": "W comes from the name wolfram."
      },
      {
        "question": "What is the name of the first artificial satellite?",
        "options": [
          "Voyager 1",
          "Apollo 11",
          "Sputnik 1",
          "Explorer 2"
        ],
        "correct": 2,
        "detail": "Sputnik 1 launched in October 1957."
      },
      {
        "question": "How many sides does a dodecagon have?",
        "options": [
          "8",
          "10",
          "11",
          "12"
        ],
        "correct": 3,
        "detail": "A dodecagon is a 12-sided polygon."
      },
      {
        "question": "What is the fastest land animal?",
        "options": [
          "Cheetah",
          "Lion",
          "Pronghorn",
          "Ostrich"
        ],
        "correct": 0,
        "detail": "Cheetahs are the fastest land animals over short distances."
      },
      {
        "question": "In computing, what does CPU stand for?",
        "options": [
          "Core Program Utility",
          "Central Processing Unit",
          "Computer Power Unit",
          "Central Program User"
        ],
        "correct": 1,
        "detail": "The CPU executes instructions."
      },
      {
        "question": "Which gas is most abundant in Earth’s atmosphere?",
        "options": [
          "Oxygen",
          "Carbon dioxide",
          "Nitrogen",
          "Argon"
        ],
        "correct": 2,
        "detail": "Nitrogen makes up about 78% of dry air."
      },
      {
        "question": "Which instrument measures atmospheric pressure?",
        "options": [
          "Hygrometer",
          "Anemometer",
          "Thermometer",
          "Barometer"
        ],
        "correct": 3,
        "detail": "A barometer measures air pressure."
      },
      {
        "question": "What is the largest living species of shark?",
        "options": [
          "Whale shark",
          "Great white",
          "Tiger shark",
          "Hammerhead"
        ],
        "correct": 0,
        "detail": "Whale sharks are filter feeders."
      },
      {
        "question": "Which planet has a prominent hexagonal storm at its north pole?",
        "options": [
          "Neptune",
          "Saturn",
          "Mercury",
          "Mars"
        ],
        "correct": 1,
        "detail": "Saturn’s north polar hexagon is a persistent atmospheric feature."
      },
      {
        "question": "What is the basic unit of electrical resistance?",
        "options": [
          "Watt",
          "Volt",
          "Ohm",
          "Ampere"
        ],
        "correct": 2,
        "detail": "Resistance is measured in ohms."
      },
      {
        "question": "Which animal is a mammal?",
        "options": [
          "Octopus",
          "Sea turtle",
          "Penguin",
          "Dolphin"
        ],
        "correct": 3,
        "detail": "Dolphins breathe air and nurse their young."
      },
      {
        "question": "What does a drone’s ESC control?",
        "options": [
          "Motor power",
          "Camera focus",
          "GPS position",
          "Video resolution"
        ],
        "correct": 0,
        "detail": "An electronic speed controller drives a motor."
      },
      {
        "question": "Which planet is closest to the Sun?",
        "options": [
          "Venus",
          "Mercury",
          "Earth",
          "Mars"
        ],
        "correct": 1,
        "detail": "Mercury is the innermost planet."
      },
      {
        "question": "What is the smallest prime number?",
        "options": [
          "0",
          "1",
          "2",
          "3"
        ],
        "correct": 2,
        "detail": "Two is the only even prime number."
      },
      {
        "question": "Which material is the main ingredient in ordinary glass?",
        "options": [
          "Copper",
          "Salt",
          "Clay",
          "Silica"
        ],
        "correct": 3,
        "detail": "Common soda-lime glass is primarily silica."
      },
      {
        "question": "Which country first landed humans on the Moon?",
        "options": [
          "United States",
          "Soviet Union",
          "China",
          "Japan"
        ],
        "correct": 0,
        "detail": "Apollo 11 landed in July 1969."
      }
    ],
    "opening": {
      "title": "Trivia Terminal",
      "text": "Choose the correct answer before the timer runs out."
    },
    "ending": {
      "title": "Quiz complete",
      "text": "The highest score wins."
    }
  },
  {
    "format": "bpge-cartridge",
    "version": 2,
    "assets": {},
    "id": "quip-battle",
    "title": "Quip Battle",
    "description": "Two anonymous answers. Everyone else votes. Funniest response wins.",
    "component": "quip",
    "color": "purple",
    "symbol": "Q",
    "rules": {
      "rounds": 2,
      "writeSeconds": 60,
      "voteSeconds": 20,
      "votePoints": 500,
      "winBonus": 500
    },
    "prompts": [
      "The worst name for a new airline.",
      "A terrible thing to hear from your dentist.",
      "The secret fourth rule of camping.",
      "A new sport that should never be in the Olympics.",
      "The least useful superpower.",
      "A rejected slogan for a zoo.",
      "The real reason dinosaurs disappeared.",
      "A weird thing to find in a cereal box.",
      "The worst possible Wi-Fi network name.",
      "What a drone would say if it could talk.",
      "The title of a very boring action movie.",
      "A suspicious item on a restaurant menu.",
      "An excuse for being late to your own wedding.",
      "A terrible password hint.",
      "Something you should never say during a job interview.",
      "The worst name for a spaceship.",
      "A strange thing to bring to a potluck.",
      "The first law of living with robots.",
      "A warning label on a time machine.",
      "A rejected flavor of toothpaste.",
      "A terrible theme for a birthday party.",
      "What aliens actually came to Earth for.",
      "The worst thing to hear from a GPS.",
      "A new job for a retired superhero.",
      "A sign that your pet is secretly a genius.",
      "The most disappointing treasure in a pirate chest.",
      "Something a squirrel would put on its resume.",
      "A terrible name for a fitness app.",
      "A very bad use for a 3D printer.",
      "The least intimidating battle cry.",
      "A strange thing to discover on the Moon.",
      "The worst thing to automate.",
      "A reason a wizard got fired.",
      "A new rule for family game night.",
      "The least helpful fortune cookie.",
      "A very unusual reason to call tech support."
    ],
    "opening": {
      "title": "Quip Battle",
      "text": "Write two answers, then vote for your favorite anonymous responses."
    },
    "ending": {
      "title": "Comedy champion",
      "text": "Thanks for playing!"
    }
  },
  {
    "format": "bpge-cartridge",
    "version": 2,
    "assets": {
      "alien": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAAQCAYAAAAMJL+VAAAAXUlEQVR4nGNgoDFgxCVR+er4f1IMahezxGoWE6kuIhUMfQtQwm1n93+Swh0XcC9lhJs7DIKI2GBxy1iIwt81I54oC0ZQEJFtATLnzVZUy0S8GXEWJcTqG/pxQHMAAPPUGZw9h9anAAAAAElFTkSuQmCC"
    },
    "id": "defend-farm",
    "title": "Defend the Farm",
    "description": "Protect the herd from alien raiders.",
    "component": "farm",
    "color": "red",
    "symbol": "!",
    "rules": {
      "waves": 5,
      "cows": 6,
      "lives": 2,
      "difficulty": 2,
      "killPoints": 100
    },
    "opening": {
      "title": "Defend the Farm",
      "text": "Use left, right and fire to protect the cows."
    },
    "ending": {
      "title": "Mission report",
      "text": "Check your team score and surviving cows."
    },
    "skins": {
      "enemy": "alien"
    }
  },
  {
    "format": "bpge-cartridge",
    "version": 2,
    "id": "blade-rally",
    "title": "Blade Rally",
    "description": "Return a glowing ball over the net with a virtual sword. Win the 1v1 tournament.",
    "component": "duel",
    "color": "orange",
    "symbol": "B",
    "opening": {
      "title": "BLADE RALLY",
      "text": "A virtual sword, a ball, and a net. Use small wrist flicks or the touch button; never swing toward anyone."
    },
    "ending": {
      "title": "TOURNAMENT COMPLETE",
      "text": "The champion claims the disk."
    },
    "rules": {
      "pointsToWin": 3,
      "flightSeconds": 1.8,
      "hitWindow": 0.52,
      "minFlight": 0.95,
      "speedup": 0.09,
      "winPoints": 1000,
      "pointPoints": 100,
      "soundEffects": true
    }
  }
];
