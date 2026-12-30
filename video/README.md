# Acadia film

A 50 second film about Acadia, 1920×1080 at 60 fps with sound. `npm run render`
writes it to `acadia.mp4`, which is left out of git because of its size.

It tells one night and one day. A student asks "Can I skip tomorrow?", the
mountains answer, and the sun comes up on the rest of the app.

| Time | Scene | File |
| --- | --- | --- |
| 0–24 s | The question, the 75% line, the peaks, the climb back, the answer | `src/night.jsx` |
| 24–44 s | Today, marks, timetable, CGPA calculator, planner | `src/day.jsx` |
| 44–50 s | Logo and address | `src/outro.jsx` |

It is made from the app itself: colours come from `app/globals.css`, cards,
rings, chips and icons from `components/`, and every percentage and "Can miss 4"
from `lib/attendance.ts`. The student, staff and timetable in `src/data.js` are
invented.

## Change it

Needs Node, Python 3 with numpy, and ffmpeg.

```bash
npm install
npx playwright install chromium
npm run build      # then open dist/index.html to watch it live, without sound
npm run stills -- 9.6 16.5 22.5
npm run render     # builds, makes the soundtrack, writes acadia.mp4
```

Every frame is drawn from the time alone, so any moment can be rendered by
itself. `soundtrack.py` repeats the cue times from `src/`: move a hit in one and
move it in the other.
