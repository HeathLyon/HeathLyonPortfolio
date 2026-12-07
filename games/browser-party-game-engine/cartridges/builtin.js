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
  },
  {
    "format": "bpge-cartridge",
    "version": 2,
    "id": "mafia",
    "title": "Mafia: Final Letter",
    "description": "Find the hidden traitor before the crew falls. Ejected players leave one final letter.",
    "component": "mafia",
    "color": "red",
    "symbol": "M",
    "assets": {},
    "opening": {
      "title": "MAFIA // FINAL LETTER",
      "text": "One of you is a traitor. Keep your role secret. Discuss, vote, and survive the blackout."
    },
    "ending": {
      "title": "Case closed",
      "text": "The truth is out."
    },
    "rules": {
      "discussionSeconds": 60,
      "voteSeconds": 25,
      "letterSeconds": 30,
      "betraySeconds": 20,
      "letterLimit": 240,
      "winPoints": 1000
    }
  },
  {
    "format": "bpge-cartridge",
    "version": 2,
    "id": "movie-showdown",
    "title": "Movie Showdown",
    "description": "Read the plot, type the exact movie title and compete for the highest score. Ten original clues, no multiple choice.",
    "component": "scenes",
    "color": "yellow",
    "symbol": "M",
    "minPlayers": 1,
    "maxPlayers": 12,
    "assets": {},
    "opening": {
      "title": "MOVIE SHOWDOWN // REEL 01",
      "text": "Ten plots. 25 seconds each. Type the title on your phone. One guess per movie. Correct answers earn 1,000 points, revealed when the timer ends."
    },
    "ending": {
      "title": "END CREDITS",
      "text": "The player with the highest score wins. Maximum score: 10,000."
    },
    "start": "intro",
    "state": {
      "Submitted": 0
    },
    "sprites": {},
    "scenes": {
      "intro": {
        "title": "THE MOVIE PLOT CHALLENGE",
        "text": "No multiple choice. Type a movie title, not a description or year. Capitalization and punctuation do not matter. One guess per film.",
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "q1"
          }
        ]
      },
      "q1": {
        "title": "REEL 01 / 10 — NAME THAT MOVIE",
        "text": "A wealthy entrepreneur invites scientists to tour his island attraction, where extinct animals have been brought back to life. A systems failure turns their visit into a fight for survival.",
        "seconds": 25,
        "show": [
          "Submitted"
        ],
        "onEnter": [
          {
            "cmd": "set",
            "key": "Submitted",
            "value": 0
          }
        ],
        "controls": [
          {
            "id": "guess",
            "type": "text",
            "label": "Lock in movie title",
            "once": true,
            "actions": [
              {
                "cmd": "set",
                "key": "matched",
                "value": false
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "Jurassic Park",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "eq",
                "left": {
                  "ref": "state.matched"
                },
                "right": true,
                "then": [
                  {
                    "cmd": "score",
                    "points": 1000,
                    "defer": true
                  }
                ]
              },
              {
                "cmd": "add",
                "key": "Submitted",
                "value": 1
              }
            ]
          }
        ],
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "a1"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "a1"
          }
        ]
      },
      "a1": {
        "title": "REVEAL 01 — JURASSIC PARK",
        "text": "Jurassic Park (1993). Correct guesses earn 1,000 points.",
        "seconds": 6,
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "q2"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "q2"
          }
        ]
      },
      "q2": {
        "title": "REEL 02 / 10 — NAME THAT MOVIE",
        "text": "An anxious father crosses the ocean with a forgetful traveling companion to find his missing son, who is trapped inside a dentist’s aquarium.",
        "seconds": 25,
        "show": [
          "Submitted"
        ],
        "onEnter": [
          {
            "cmd": "set",
            "key": "Submitted",
            "value": 0
          }
        ],
        "controls": [
          {
            "id": "guess",
            "type": "text",
            "label": "Lock in movie title",
            "once": true,
            "actions": [
              {
                "cmd": "set",
                "key": "matched",
                "value": false
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "Finding Nemo",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "eq",
                "left": {
                  "ref": "state.matched"
                },
                "right": true,
                "then": [
                  {
                    "cmd": "score",
                    "points": 1000,
                    "defer": true
                  }
                ]
              },
              {
                "cmd": "add",
                "key": "Submitted",
                "value": 1
              }
            ]
          }
        ],
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "a2"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "a2"
          }
        ]
      },
      "a2": {
        "title": "REVEAL 02 — FINDING NEMO",
        "text": "Finding Nemo (2003). Correct guesses earn 1,000 points.",
        "seconds": 6,
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "q3"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "q3"
          }
        ]
      },
      "q3": {
        "title": "REEL 03 / 10 — NAME THAT MOVIE",
        "text": "A family hides its unusual abilities until the father accepts a mysterious job. The family must reunite to stop a former fan and his destructive invention.",
        "seconds": 25,
        "show": [
          "Submitted"
        ],
        "onEnter": [
          {
            "cmd": "set",
            "key": "Submitted",
            "value": 0
          }
        ],
        "controls": [
          {
            "id": "guess",
            "type": "text",
            "label": "Lock in movie title",
            "once": true,
            "actions": [
              {
                "cmd": "set",
                "key": "matched",
                "value": false
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "The Incredibles",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "Incredibles",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "eq",
                "left": {
                  "ref": "state.matched"
                },
                "right": true,
                "then": [
                  {
                    "cmd": "score",
                    "points": 1000,
                    "defer": true
                  }
                ]
              },
              {
                "cmd": "add",
                "key": "Submitted",
                "value": 1
              }
            ]
          }
        ],
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "a3"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "a3"
          }
        ]
      },
      "a3": {
        "title": "REVEAL 03 — THE INCREDIBLES",
        "text": "The Incredibles (2004). Correct guesses earn 1,000 points.",
        "seconds": 6,
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "q4"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "q4"
          }
        ]
      },
      "q4": {
        "title": "REEL 04 / 10 — NAME THAT MOVIE",
        "text": "A teenager accidentally travels to the year 1955 in a modified sports car. He must arrange his parents’ romance before he can return to his own time.",
        "seconds": 25,
        "show": [
          "Submitted"
        ],
        "onEnter": [
          {
            "cmd": "set",
            "key": "Submitted",
            "value": 0
          }
        ],
        "controls": [
          {
            "id": "guess",
            "type": "text",
            "label": "Lock in movie title",
            "once": true,
            "actions": [
              {
                "cmd": "set",
                "key": "matched",
                "value": false
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "Back to the Future",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "Back to the Future 1",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "eq",
                "left": {
                  "ref": "state.matched"
                },
                "right": true,
                "then": [
                  {
                    "cmd": "score",
                    "points": 1000,
                    "defer": true
                  }
                ]
              },
              {
                "cmd": "add",
                "key": "Submitted",
                "value": 1
              }
            ]
          }
        ],
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "a4"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "a4"
          }
        ]
      },
      "a4": {
        "title": "REVEAL 04 — BACK TO THE FUTURE",
        "text": "Back to the Future (1985). Correct guesses earn 1,000 points.",
        "seconds": 6,
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "q5"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "q5"
          }
        ]
      },
      "q5": {
        "title": "REEL 05 / 10 — NAME THAT MOVIE",
        "text": "A young hobbit leaves his home with a dangerous heirloom. Eight companions join him on a journey to keep it away from a powerful enemy.",
        "seconds": 25,
        "show": [
          "Submitted"
        ],
        "onEnter": [
          {
            "cmd": "set",
            "key": "Submitted",
            "value": 0
          }
        ],
        "controls": [
          {
            "id": "guess",
            "type": "text",
            "label": "Lock in movie title",
            "once": true,
            "actions": [
              {
                "cmd": "set",
                "key": "matched",
                "value": false
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "The Lord of the Rings: The Fellowship of the Ring",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "The Fellowship of the Ring",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "Fellowship of the Ring",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "Lord of the Rings Fellowship of the Ring",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "LOTR Fellowship of the Ring",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "eq",
                "left": {
                  "ref": "state.matched"
                },
                "right": true,
                "then": [
                  {
                    "cmd": "score",
                    "points": 1000,
                    "defer": true
                  }
                ]
              },
              {
                "cmd": "add",
                "key": "Submitted",
                "value": 1
              }
            ]
          }
        ],
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "a5"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "a5"
          }
        ]
      },
      "a5": {
        "title": "REVEAL 05 — THE LORD OF THE RINGS: THE FELLOWSHIP OF THE RING",
        "text": "The Lord of the Rings: The Fellowship of the Ring (2001). Correct guesses earn 1,000 points.",
        "seconds": 6,
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "q6"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "q6"
          }
        ]
      },
      "q6": {
        "title": "REEL 06 / 10 — NAME THAT MOVIE",
        "text": "An astronaut is mistakenly left behind on another planet. He uses science, ingenuity and an improvised garden to survive while his crew plans a rescue.",
        "seconds": 25,
        "show": [
          "Submitted"
        ],
        "onEnter": [
          {
            "cmd": "set",
            "key": "Submitted",
            "value": 0
          }
        ],
        "controls": [
          {
            "id": "guess",
            "type": "text",
            "label": "Lock in movie title",
            "once": true,
            "actions": [
              {
                "cmd": "set",
                "key": "matched",
                "value": false
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "The Martian",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "Martian",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "eq",
                "left": {
                  "ref": "state.matched"
                },
                "right": true,
                "then": [
                  {
                    "cmd": "score",
                    "points": 1000,
                    "defer": true
                  }
                ]
              },
              {
                "cmd": "add",
                "key": "Submitted",
                "value": 1
              }
            ]
          }
        ],
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "a6"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "a6"
          }
        ]
      },
      "a6": {
        "title": "REVEAL 06 — THE MARTIAN",
        "text": "The Martian (2015). Correct guesses earn 1,000 points.",
        "seconds": 6,
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "q7"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "q7"
          }
        ]
      },
      "q7": {
        "title": "REEL 07 / 10 — NAME THAT MOVIE",
        "text": "An ordinary insurance salesman begins noticing strange patterns in his seemingly perfect town. He discovers that his entire life has been staged for an audience.",
        "seconds": 25,
        "show": [
          "Submitted"
        ],
        "onEnter": [
          {
            "cmd": "set",
            "key": "Submitted",
            "value": 0
          }
        ],
        "controls": [
          {
            "id": "guess",
            "type": "text",
            "label": "Lock in movie title",
            "once": true,
            "actions": [
              {
                "cmd": "set",
                "key": "matched",
                "value": false
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "The Truman Show",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "Truman Show",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "eq",
                "left": {
                  "ref": "state.matched"
                },
                "right": true,
                "then": [
                  {
                    "cmd": "score",
                    "points": 1000,
                    "defer": true
                  }
                ]
              },
              {
                "cmd": "add",
                "key": "Submitted",
                "value": 1
              }
            ]
          }
        ],
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "a7"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "a7"
          }
        ]
      },
      "a7": {
        "title": "REVEAL 07 — THE TRUMAN SHOW",
        "text": "The Truman Show (1998). Correct guesses earn 1,000 points.",
        "seconds": 6,
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "q8"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "q8"
          }
        ]
      },
      "q8": {
        "title": "REEL 08 / 10 — NAME THAT MOVIE",
        "text": "A young Viking befriends a creature his village considers an enemy. Their friendship challenges generations of conflict and changes his community.",
        "seconds": 25,
        "show": [
          "Submitted"
        ],
        "onEnter": [
          {
            "cmd": "set",
            "key": "Submitted",
            "value": 0
          }
        ],
        "controls": [
          {
            "id": "guess",
            "type": "text",
            "label": "Lock in movie title",
            "once": true,
            "actions": [
              {
                "cmd": "set",
                "key": "matched",
                "value": false
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "How to Train Your Dragon",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "eq",
                "left": {
                  "ref": "state.matched"
                },
                "right": true,
                "then": [
                  {
                    "cmd": "score",
                    "points": 1000,
                    "defer": true
                  }
                ]
              },
              {
                "cmd": "add",
                "key": "Submitted",
                "value": 1
              }
            ]
          }
        ],
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "a8"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "a8"
          }
        ]
      },
      "a8": {
        "title": "REVEAL 08 — HOW TO TRAIN YOUR DRAGON",
        "text": "How to Train Your Dragon (2010). Correct guesses earn 1,000 points.",
        "seconds": 6,
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "q9"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "q9"
          }
        ]
      },
      "q9": {
        "title": "REEL 09 / 10 — NAME THAT MOVIE",
        "text": "An explosion aboard a spacecraft forces three astronauts and a ground control team to abandon their planned lunar landing and improvise a way home.",
        "seconds": 25,
        "show": [
          "Submitted"
        ],
        "onEnter": [
          {
            "cmd": "set",
            "key": "Submitted",
            "value": 0
          }
        ],
        "controls": [
          {
            "id": "guess",
            "type": "text",
            "label": "Lock in movie title",
            "once": true,
            "actions": [
              {
                "cmd": "set",
                "key": "matched",
                "value": false
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "Apollo 13",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "Apollo Thirteen",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "eq",
                "left": {
                  "ref": "state.matched"
                },
                "right": true,
                "then": [
                  {
                    "cmd": "score",
                    "points": 1000,
                    "defer": true
                  }
                ]
              },
              {
                "cmd": "add",
                "key": "Submitted",
                "value": 1
              }
            ]
          }
        ],
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "a9"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "a9"
          }
        ]
      },
      "a9": {
        "title": "REVEAL 09 — APOLLO 13",
        "text": "Apollo 13 (1995). Correct guesses earn 1,000 points.",
        "seconds": 6,
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "q10"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "q10"
          }
        ]
      },
      "q10": {
        "title": "REEL 10 / 10 — NAME THAT MOVIE",
        "text": "A grandfather reads a sick child a story about a young woman, her lost love, an expert swordsman and a giant on a quest filled with unlikely adventures.",
        "seconds": 25,
        "show": [
          "Submitted"
        ],
        "onEnter": [
          {
            "cmd": "set",
            "key": "Submitted",
            "value": 0
          }
        ],
        "controls": [
          {
            "id": "guess",
            "type": "text",
            "label": "Lock in movie title",
            "once": true,
            "actions": [
              {
                "cmd": "set",
                "key": "matched",
                "value": false
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "The Princess Bride",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "textEq",
                "left": {
                  "ref": "event.text"
                },
                "right": "Princess Bride",
                "then": [
                  {
                    "cmd": "set",
                    "key": "matched",
                    "value": true
                  }
                ]
              },
              {
                "cmd": "if",
                "op": "eq",
                "left": {
                  "ref": "state.matched"
                },
                "right": true,
                "then": [
                  {
                    "cmd": "score",
                    "points": 1000,
                    "defer": true
                  }
                ]
              },
              {
                "cmd": "add",
                "key": "Submitted",
                "value": 1
              }
            ]
          }
        ],
        "onTimeout": [
          {
            "cmd": "goto",
            "scene": "a10"
          }
        ],
        "onAdvance": [
          {
            "cmd": "goto",
            "scene": "a10"
          }
        ]
      },
      "a10": {
        "title": "REVEAL 10 — THE PRINCESS BRIDE",
        "text": "The Princess Bride (1987). Correct guesses earn 1,000 points.",
        "seconds": 6,
        "onTimeout": [
          {
            "cmd": "end",
            "text": "Movie Showdown complete — check the final leaderboard."
          }
        ],
        "onAdvance": [
          {
            "cmd": "end",
            "text": "Movie Showdown complete — check the final leaderboard."
          }
        ]
      }
    }
  }
];
