# When I Grow Up! – build notes (separate unit, not linked from the live site)

- Source: When-I-Grow-Up.pdf only (no separate script file or cover). The PDF lines are treated as the approved script.
- Pages: index.html, show.css, app.js (stage, audio controller, runner, teacher panel), games.js (15 games), data.js (generated).
- Data: _build/script.py (lines, intro order, costume chain) → build_data.py → data.js. Voice: gen2.py + vox.py (Kokoro TTS, checked by two speech recognisers, loudness-normalised by norm.py). Cue sheet: cue-sheet.csv.
- All 449 clips are synthetic and UNREVIEWED by a proficient English speaker.
- Show order assumption to confirm: Teacher opening → job intros → TV Presenter intro → All: dreams → TV Presenter: transition + own costume + 'What are you wearing, Teacher?' → Teacher costume lines → costume chain → TV Presenter closing line → Teacher closing → All: work hard → farewell.
