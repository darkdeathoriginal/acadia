# Acadia design system

Acadia's logo is a snow-capped mountain. The interface is built from the same
mountain: **every subject is a peak, its height is your attendance, and snow
only settles above the 75% line.** You can see how the semester is going before
reading a number.

Dark theme is the range at night, light theme is the same range on a clear
morning. The app follows the device until someone picks a theme under More.

## Colour

Values are in `app/globals.css` and exposed as Tailwind names in
`tailwind.config.js`. Never write a hex value in a component.

| Token | Use it for |
| --- | --- |
| `bg`, `card`, `well` | Page, raised surfaces, and recessed areas such as tracks and inputs |
| `line` | Dividers inside a card |
| `fg`, `fg-2`, `fg-3` | Main text, supporting text, labels. All pass 4.5:1 on every surface |
| `accent`, `on-accent` | Main action, current selection, attendance that is safe |
| `sun` | On the edge: exactly at the limit. Also the event dot in the planner |
| `glow` | Under 75%, absent, and errors |
| `mint`, `heather`, `rose`, `teal` | Course colours in the timetable, nothing else |
| `--*-tint` | Course colours when text sits on top |
| `--sky-*`, `--face-*`, `--snow-*`, `--low-*` | The mountain scene |

`sun` and `glow` always come with words ("Attend next 6"), never on their own.

## Type

Red Hat Display for headings and figures (`font-display`), Red Hat Text for
everything you read.

| Class | Size | For |
| --- | --- | --- |
| `text-hero` | 64px | The one number a page is about |
| `text-title` | 28px | Page and focus-card titles |
| `text-heading` | 18px | Card and section titles |
| `text-body` | 16px | Default |
| `text-small` | 14px | Supporting details |
| `text-tiny` | 12px | Dense places only: week grid, calendar |

Sentence case everywhere. No all-caps labels.

## Shape, depth and motion

- Cards `rounded-card` (24px), buttons and inputs `rounded-control` (14px),
  sheets `rounded-sheet` (32px). Chips and switches are pills.
- `shadow-card` for anything on the page, `shadow-float` only for what sits
  above it: the dock, sheets and the live class.
- Peaks rise once when a page opens and cards follow. Nothing loops. Everything
  stops under `prefers-reduced-motion`.

## Components

| Component | Notes |
| --- | --- |
| `Scene` | The mountains. Pass `peaks` for a chart and `snowlineAt` for the 75% line; without them it is a backdrop. Give charts a `label` that says the same thing in words |
| `PageHeader`, `PageBody` | Start every page without a chart with these |
| `ui/Card` | `Card`, `Chip`, `SectionTitle` |
| `ui/Ring` | A percentage. `threshold` cuts the 75% notch |
| `ui/Segmented` | Two or three views of the same thing |
| `ui/Sheet` | Details and dialogs: bottom sheet on phones, centred from `md` |
| `ui/Button` | One `primary` per screen. `IconButton` needs a `label` |
| `ui/Field` | `TextField`, `Select`, `TextArea`, always labelled |
| `ui/Notice` | `Notice`, and `LoadError` when a request fails |
| `ui/Skeleton` | Loading cards |
| `SubjectCard`, `SubjectSheet` | Attendance for a subject, and the "what if I miss 3?" planner |
| `MarkCard` | Each test's bar is as wide as the marks it carries |

Navigation is five places: a floating dock on phones, a rail from `md`. Tools
such as the planner live under More.

## Rules that keep it honest

- Percentages round **down**. 74.96 must never read as 75.
- Say what to do, not only what is wrong: "Attend next 6", not "Low".
- Touch targets are at least 44px.
- An empty list says why it is empty.
