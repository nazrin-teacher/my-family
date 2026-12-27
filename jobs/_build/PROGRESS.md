# When I Grow Up! – work in progress (not linked from the live site)

Status (2026-12-27):
- Sources: When-I-Grow-Up.pdf only (no separate script file, no separate cover). PDF lines are the approved script (teacher decision).
- Done: 20 character cutouts (img/char), 20 backgrounds (img/bg), cover (img/cover.webp), prop crops (img/prop; 3 roles have no visible prop: principal=computer, astronaut=rocket; ballet shoes cropped from the background).
- Done: _build/script.py – all lines, intro order and costume chain (chain verified with and without Photographer).
- In progress: voice cues (_build/gen.py → audio/, _build/cues.json). Voices: guide af_heart, girls af_bella, boys am_michael, Teacher role af_sarah, Presenter am_puck, chorus af_kore. Two takes: L (learning, speed .72, 0.7 s gaps) and N (natural, .88, 0.36 s gaps). All clips unreviewed TTS.
- Not started: app shell (index.html, css, js), games, tests, Turkish teacher guide (outside the site).

Next steps:
1. Finish gen.py (it resumes where it stopped; needs kokoro-onnx + sherpa-onnx models from GitHub releases).
2. Re-check prop crops: doctor, engineer, police, chef crops include faces/clothes – tighten.
3. Build the app shell + Pilot journey, then the core games (Listen & Touch, Flashlight, Memory, What's Missing, Whose Is It, Pack My Bag, Build My Line, Sentence Train, Finish My Sentence, Turtle or Rabbit, Spin & Act, Magic Microphone, My Role, Pass the Turn, The Big Show).
4. Show order assumption to confirm: Teacher opening → intros → Student line 1 → Teacher clothes → costume chain → Student line 2 → Teacher closing → All: dreams → work hard → farewell.
5. No Turkish anywhere on the site.
