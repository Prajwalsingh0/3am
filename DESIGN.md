# Nocturne — Design System

> *A moonlit, after-hours confessional. Two identities, one markup.*

The app ships two themes switched by `data-theme` on `<html>`:

- **`transmission`** (default) — "late-night radio". Warm black canvas, amber signal accents, condensed display type.
- **`notes`** — "soft, handwritten". Lavender paper, ink text, taped notes.

The choice persists in `localStorage["3am-theme"]` and is applied by an inline script in `<head>` before first paint (no flash). Toggle: `#theme-toggle` in the header.

All styling lives in four cascading files: `styles.css` (base mechanics), `styles-polish.css` / `styles-ux.css` (interaction layer), and **`styles-premium.css` — the authoritative theme layer**, loaded last. Theme values are CSS custom properties declared on `:root, [data-theme="transmission"]` and overridden under `[data-theme="notes"]`.

---

## 1. Tokens

### Transmission palette

| Token | Value | Role |
|---|---|---|
| `--bg` | `#0C0905` | Page canvas (warm black) |
| `--panel` | `#15100A` | Cards, composer, rails |
| `--panel-raise` | `#1B150D` | Recessed surfaces inside panels |
| `--panel-border` | `rgba(255,178,36,0.22)` | Amber signal border |
| `--amber` | `#FFB224` | Primary accent — CTAs, active states |
| `--amber-dim` | `rgba(255,178,36,0.14)` | Accent wash |
| `--amber-glow` | `0 0 50px rgba(255,178,36,0.5)` | Glow text-shadow on display type |
| `--cream` | `#F3E6C8` | Primary text |
| `--dim` | `#A99A78` | Secondary text |
| `--faint` | `#6E6350` | Metadata, placeholders |
| `--live` | `#FF5A36` | On-air red-orange — live dot, badges |

### Notes palette

| Token | Value | Role |
|---|---|---|
| `--bg` | `#E8E3F3` | Lavender paper (dot-grid texture) |
| `--panel` | `#FFFFFF` | Note paper |
| `--cream` | `#2A2438` | Ink text |
| `--dim` / `--faint` | `#5E5675` / `#8A84A0` | Muted ink |
| `--amber` | `#B8860B` | Ochre accent |
| `--live` | `#D64541` | Coral status |

Mood note tints (Notes only): lonely `#F8D3D8`, anxious `#CDE3F7`, sad `#DCD3F4`, excited `#FBEBB0`, can't stop thinking `#CFE8D5`, just bored `#EDEAF3`.

### Type

| Role | Font | Notes |
|---|---|---|
| Display / brand / headings / countdown | **Big Shoulders Display** 800 (Transmission), **Nunito** 800 (Notes) | `--font-display`, uppercase, amber glow in Transmission |
| Body / UI | **IBM Plex Sans** (Transmission), **Nunito** 600–900 (Notes) | `--font-body` |
| Data / labels / frequencies | **IBM Plex Mono** | `--font-mono` |
| Handwriting (Notes post text, comfort note) | **Caveat** 600/700 | `--font-hand` |
| Receipt print | **Courier Prime** + **Archivo Black** | receipt only |

Google Fonts, `preconnect` + `display=swap`, system fallbacks everywhere.

### Radii & motion

- `--radius: 12px` panels, `--radius-sm: 8px` chips (Notes: 4px / 3px for paper feel).
- Easing: `--ease-out` (standard), `--ease-spring` (playful).
- Motion tempos: micro 120–220ms, interface 200–400ms, atmospheric 400–800ms. `prefers-reduced-motion` disables all looping and entrance animation.

---

## 2. Screens

### Closed screen (`#closed-screen`)

Centered broadcast standby. **Transmission:** "Off air" pill, huge amber countdown (`#countdown`, ~230px desktop / `clamp()` mobile) rendered as `.cd-part` tile spans (textContent still reads `HH:MM:SS`), a radio dial — `repeating-conic-gradient` tick scale + red-orange needle sweeping 14s — three info panels (on-air hours, timezone `#timezone-display`, retention), italic cream comfort message, dev bypass button.

**Notes:** paper moon (CSS circle, bob 8s, closed eyes via `.moon-eye` spans), three twinkling `.closed-star`s, countdown as white rounded tiles, comfort message as a butter-yellow taped note rotated −2°.

### Opening screen (`#opening-screen`)

Pulsing live dot + "Take a breath." + minutes-until badge. Same language in both themes.

### Open screen (`#open-screen`)

- **Header:** brand `nocturne 3am`, `#theme-toggle`, `#live-indicator`, `#active-users`, `#notif-bell`, "On air" pill.
- **On-air bar:** "Open till 6" label, `#onair-progress` gradient fill (fraction of the 1:00–6:00 window elapsed), `#onair-remaining`.
- **Three columns** (`.open-layout`): left rail **Stations** — `#mood-filter-bar` renders each `CONFIG.MOODS` entry as a station with its `CONFIG.STATION_FREQS` frequency (88.1–104.9); "All frequencies" is the default. Centre: composer + feed. Right rail: ghost card (`#ghost-rail-card`, dashed border, "carried over from last night"), Signing off card, Heartbeat card.
- **Composer:** panel with "Write into the night" kicker, `#post-input`, `#mood-picker` chips, `#anonymous-check` / `#survivor-check` (amber accent), `#char-count`, amber `#post-button`.
- **Post cards:** panel with `№` entry number, waveform (`.heartbeat-dot` > 6 `.wave-bar`s, speed via `--pulse-duration`), `soul #xxxx`/`anonymous` label, mood tag, `#post-content` (~21px/1.5 Transmission; Caveat 1.7rem Notes), reaction pills (SVG marginalia marks), whisper pill.
- **Notes feed:** `.feed` becomes a 2-column masonry (`column-count`), cards are mood-tinted taped notes with `--note-rotate` jitter and a tape strip `::before`.

Mobile (<820px): single column; stations become a horizontally scrolling chip row (freq hidden); right rail drops below the feed (hidden ≥1100px→820px range adjusts); header condenses; on-air bar persists under the header.

---

## 3. Interactions & motion

- **Reactions:** five SVG marginalia marks (😔 heavy, 💀 gone quiet, 🫂 held, ❤️‍🩹 mending, 🌙 still awake). Hover lift, press squash, ink-draw on activation (`markDraw`), per-mark landing gesture (`markPress`/`markHeavy`/`markQuiet`/`markMend`/`markAwake`/`markLift`), pen-tick underline, moonlit glow, count pop (`countTick`). Animations gated on `.just-marked`, computed by diffing reaction signatures in `renderPosts`, with a 900ms stamp window so the server-reconcile re-render can't cut the gesture short.
- **Whisper:** open/close via `.open`/`.closing`, replies cascade (`whisperReplyIn`), send button press.
- **Overlays:** ghost/night-wrap staggered text rises; drawers and pickers slide/fade; menu items cascade; notification badge pops; badge shake on new whispers (`bell-shake`).
- **Composer:** focus glow ring; share button press + `share-success` settle; new-posts pill drops in; entries cascade in (`entryIn`/`cardEnter`, fresh posts only).
- **Atmosphere:** auratope glow behind body (Transmission), dot-grid paper texture (Notes), starfield canvas on locked screens, film grain overlay.

---

## 4. Share as receipt (feature, not a theme)

Each post's `···` menu has **share as receipt**. `sharePostAsReceipt(postId)` builds an off-screen `.share-receipt` (paper `#F5F2E9`, ink `#1B1B1B`, Courier Prime + Archivo Black), captures it with `html2canvas` at 2×, and shares the PNG via `navigator.share` (touch devices, 6s timeout) or downloads `3am-receipt.png`.

Contents — public post data only: entry number (content-hash, not the internal id), time, mood, soul label, post text, dotted-leader tally rows for all five reactions + whispers, CSS barcode strip, "THANK YOU FOR STAYING UP", torn zigzag edge (transparent PNG). Never includes ids, IPs, or reporter data.

---

## 5. Accessibility & constraints

- All element ids/classes/aria hooks preserved (`#post-input`, `#mood-picker`, `#anonymous-check`, `#survivor-check`, `#post-button`, `#countdown`, `#notif-bell`, `#live-indicator`, `#user-count-value`, `#closed-screen`, `#opening-screen`, `#open-screen`, …).
- Touch targets ≥ 40–44px; keyboard `:focus-visible` amber outline; `/` focuses the composer.
- Contrast ≥ 4.5:1 for body text in both themes.
- Backend, APIs, rate limits, time gating, admin routes untouched.
- Tests: `tests/e2e/redesign.spec.js` covers theme persistence and receipt generation; `tests/integration/api.test.js` unchanged (15 tests).
