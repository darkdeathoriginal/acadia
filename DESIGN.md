# Acadia design system

Acadia is an attendance register, so it looks like one: ruled rows, big figures, and three pens.

Values live in `app/globals.css` and are exposed as Tailwind classes in `tailwind.config.js`. Never write a hex value or a stock Tailwind colour (`bg-slate-700`) in a component.

## Three pens

Each colour has one job. If something isn't doing that job, it stays in ink.

| Pen | Class | Means | Used for |
| --- | --- | --- | --- |
| Blue pen | `pen` | Acadia, and things you can act on | Primary button, links, current tab and page, meter fill |
| Highlighter | `marker` | Now | Today's day order, the class in progress, today in the planner |
| Red pen | `redpen` | You're short, or something failed | Attendance under 75%, an absent mark, errors |

So being absent isn't red by itself, a selected tab is never yellow, and logging out is an ordinary button.

## Colour

| Token | Dark | Light | Use |
| --- | --- | --- | --- |
| `paper` | `#070A24` | `#F2F7FA` | Page background |
| `raised` | `#10153A` | `#FFFFFF` | Navigation, dialogs, inputs |
| `sunken` | `#1A2150` | `#DFE9EF` | Meter track, hover, selected nav item, skeletons |
| `rule` | `#262E63` | `#C6D6E0` | Lines between rows (decorative) |
| `edge` | `#6470AE` | `#6F87A0` | Borders of inputs and secondary buttons |
| `ink` | `#ECF3FC` | `#0A0F3C` | Main text |
| `ink-2` | `#B4BFE0` | `#3F4873` | Supporting text |
| `ink-3` | `#8F9AC6` | `#58628A` | Codes, labels, inactive tabs |
| `pen` / `on-pen` | `#70CBFF` / `#04102E` | `#1546C4` / `#FFFFFF` | Blue pen and text on it |
| `marker` / `on-marker` | `#FFD94A` / `#1B1400` | `#FFDF5C` / `#0A0F3C` | Highlighter and text on it |
| `redpen` / `redpen-wash` | `#FF8C88` / `#3A1430` | `#BE1E2D` / `#FBE1E2` | Red pen and its error background |

Text pairs meet 4.5:1 in both themes; `edge` meets 3:1. The theme follows the device unless the student picks one on the User page (`lib/theme.ts`).

## Type

One family, Anek Latin, using its width axis for contrast: condensed for figures and titles, normal width for reading.

| Class | Size | Use |
| --- | --- | --- |
| `font-condensed text-figure` | 44/40, 700 | The one number a row exists to show |
| `font-condensed text-title` | 28/32, 700 | Page and dialog titles |
| `text-heading` | 19/24, 600 | Subject names; condensed for times and dates |
| `text-body` | 16/24 | Everything else |
| `text-small` | 14/20 | Codes, labels, captions |

## Layout

- Rows, not cards. Lists run edge to edge and are separated by `border-b border-rule`.
- Page gutter is `px-5`, and `px-10` from `md`.
- Below `md`, navigation is a bottom bar plus a menu. From `md` it is a left rail.
- Corners: `rounded-control` (6px) for anything you press or type in, `rounded-panel` (12px) for dialogs. Rows and meters are square.
- No shadows and no gradients.

## Components

| Component | Notes |
| --- | --- |
| `ui/Button` | `primary` (one per screen) or `secondary`. `loading` disables it and shows a spinner. `IconButton` needs a `label`. |
| `ui/Field` | `TextField`, `Select`, `TextArea`. Labels are always visible, or `hideLabel` inside a numbered row. |
| `ui/Tabs` | Pass `percentage` from `HorizontalScroll` and the underline follows the finger. |
| `ui/Meter` | `threshold` draws a tick and turns the bar red below it. |
| `ui/Notice` | `info` or `error`. `LoadError` is the full-page version. |
| `ui/Skeleton` | `RegisterSkeleton` for subject lists, `TableSkeleton` for the rest. |
| `SwipePage` | The Theory/Practical layout used by Attendance and Marks. |
| `AppFrame`, `AuthFrame` | Signed-in and signed-out page frames. |

## Icons and words

- Icons are from `lucide-react`. No emoji in the interface.
- Sentence case everywhere: "CGPA calculator", not "CGPA Calculator".
- Say what happened and what to do next: "Couldn't load your marks. Check your connection, then refresh the page."
