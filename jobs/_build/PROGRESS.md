# When I Grow Up! – build notes (separate unit, not linked from the live site)

- Source: When-I-Grow-Up.pdf only (no separate script file or cover). The PDF lines are treated as the approved script.
- Pages: index.html, show.css, app.js (stage, audio controller, runner, teacher panel), games.js (15 games), data.js (generated).
- Data: _build/script.py (lines, intro order, costume chain) → build_data.py → data.js. Voice: gen2.py + vox.py (Kokoro TTS, checked by two speech recognisers, loudness-normalised by norm.py). Cue sheet: cue-sheet.csv.
- All 431 clips are synthetic and UNREVIEWED by a proficient English speaker.
- Show order assumption to confirm: Teacher opening → job intros → Presenter line 1 → Teacher costume lines → costume chain → Presenter line 2 → Teacher closing → All: dreams → work hard → farewell.

- 2026-12-28: Student Presenter is now TV Presenter, a full job role (id `presenter`). Show order: Teacher opening, job intros (Dentist, Photographer, Ballet Dancer, TV Presenter), All: dreams, TV Presenter transition and costume, Teacher costume lines, costume chain, Teacher closing, All: work hard, farewell. TV Presenter clips: `gen_presenter.py`. This replaces the order noted above.
