# Motion SDK — V0.7

Motion Lab (`motion-lab.html`) is independent of game rooms. Host a sensor room on a computer and scan its QR on a phone. Connect, tap Enable motion, then hold the phone in a comfortable portrait grip and calibrate. Use small wrist movements, not full swings, and keep clear of other people. The lab accepts one controller at a time. The desktop simulation is synthetic; local mode needs no network.

HTTPS is required (localhost is also considered secure on the same device). iOS Safari may prompt for motion/orientation permission; Android support varies. A successful permission request does not guarantee a sensor exists or produces samples. Null fields are shown as unavailable. DeviceMotionEvent.acceleration is linear acceleration without gravity when available; no position is inferred. DeviceOrientationEvent gives approximate Euler angles in device coordinates, not a physical position. Raw sensor-event rate is measured, processing is capped near 30 Hz and remote telemetry is capped near 20 Hz. RTT is an application ping round-trip, not one-way latency. PeerJS cloud signaling and the existing default ICE configuration are used; restricted networks may require TURN. Only the connected lab host receives sensor samples, which are not persisted. The six-character code is an invitation, not strong authentication. Sensor access stops on page hide or when the session closes.

## Cartridge control

Version 2 scene cartridges may now specify a motion control. The SDK handles permission, sensor sampling, gesture detection and transmission. The host checks that the player is online, the scene sequence matches, the gesture matches and the cooldown has elapsed. These are client-reported gestures, not anti-cheat proof.

```json
{"id":"swing","type":"motion","gesture":"horizontal","label":"Wrist turn","once":false,"actions":[{"cmd":"score","points":10},{"cmd":"message","text":{"ref":"event.gesture"}}]}
```

Supported gestures: `horizontal`, `vertical`, `diagonal`, `twist`, `thrust`, `shake`, `tilt-left`, `tilt-right`, `still`. The first four are approximate dominant-axis classifications in a portrait grip; test orientation and thresholds on physical hardware. `thrust` uses device Z linear acceleration, `shake` uses repeated acceleration peaks, tilt uses calibrated gamma, still uses low motion for ~900 ms. Swing magnitude is angular speed (degrees/s); thrust/shake use m/s²; tilt uses degrees. `event.strength` and `event.gesture` are available to existing `if`, `set`, `message`, `score` etc. The default angular threshold is 100 degrees/s, global detector cooldown 450 ms; host motion control cooldown is 400 ms. Motion Lab allows tuning the threshold in the lab session only. `once` defaults to true per scene/player; set false for repeatable actions. If multiple controls bind the same gesture, the first enabled control is used. Provide touch fallback controls for unsupported devices. In local demo mode motion controls have synthetic action buttons. Motion input is only activated by an explicit player tap, and stops when leaving motion-enabled gameplay or hiding the page.

Import `examples/motion-target.bpge.json` into the existing cartridge workshop for a complete working example. No full dueling game, true 3D position tracking, continuous analog motion cartridge input, or custom per-cartridge gesture thresholds are implemented yet.
