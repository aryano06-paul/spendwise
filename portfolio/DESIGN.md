---
name: aryan-paul-portfolio
colors: { room: "#6E726C", room-edge: "#3A3D39", ink: "#0B0C0A", paper: "#F6F6F1", ember: "#FF8A3D", ice: "#6FC7FF" }
typography:
  hero: { font: Imbue, weight: 300, size: "clamp(3.5rem, 11vw, 11rem)", lineHeight: 0.86, tracking: -0.03em }
  statement: { font: Imbue, weight: 300, size: "clamp(1.75rem, 3.4vw, 3.5rem)", lineHeight: 1 }
  project: { font: Imbue, weight: 300, size: "clamp(1.75rem, 3vw, 3rem)" }
  label: { font: Martian Mono, weight: 400, size: 11-12px, lineHeight: 1.25 }
  description: { font: Martian Mono, weight: 400, size: 14px, lineHeight: 1.6 }
spacing: { margin: 20px, margin-mobile: 16px, target: 44px }
rounded: 0
---

# DESIGN.md: Aryan Paul portfolio

## 1. Theme and atmosphere
One grey room, one living liquid, huge thin serif against tiny monospace. The
single big moment is **quantization**: smooth oil snaps into a dithered pixel
grid and the room goes near-black, after EdgeVision-Pi5 (INT8 models on a
Raspberry Pi). Everything else stays quiet.

## 2. Colour
| Token | Value | Role |
|---|---|---|
| `--room` | `#6E726C` | background centre |
| `--room-edge` | `#3A3D39` | background edge |
| `--ink` | `#0B0C0A` | liquid body, quantized background |
| `--paper` | `#F6F6F1` | all text, lines, icons, focus rings |
| `--ember` | `#FF8A3D` | liquid rim, warm side only |
| `--ice` | `#6FC7FF` | liquid rim, cool side only |

- Paper on room is 4.5:1, so small text is **always** full-opacity paper. The
  lone exception is rows not being hovered (45%, transient).
- Lines are paper at 50%. The background carries ~2% noise to stop banding.
- In quantized mode small text gets an ink backing so the heat map can't eat it.

## 3. Typography
| Role | Face | Rules |
|---|---|---|
| Display | Imbue 300, `opsz` 100 | uppercase, line-height 0.86, tracking -0.03em |
| Ornament | Pinyon Script | hero ampersand and the footer S. Nowhere else |
| Mono | Martian Mono 400 | uppercase, 11 to 12px, line-height 1.25 |

Hero `clamp(3.5rem, 11vw, 11rem)` / statement `clamp(1.75rem, 3.4vw, 3.5rem)` /
project `clamp(1.75rem, 3vw, 3rem)`. Project descriptions are sentence case, 14px,
line-height 1.6, 60 characters at most.

## 4. Layout
- 12 columns. Page margin 20px, 16px below 768px.
- `--gutter` keeps scrolling text clear of the bottom-right buttons.
- Large empty areas are deliberate: the liquid needs them.

## 5. Components
- **Box button:** 44px square, 1px paper line, no fill at rest, inverts on hover.
- **Frame:** progress bar, links, two buttons. Text fades out before passing under it.
- **Work row:** a button that expands in place, one open at a time. The code link
  sits beside the button, never inside it.
- **Terminal:** ink panel, 1px line. With the two frame buttons, the only opaque surface.

## 6. Depth
None. Square corners, no shadows, cards, pills, glass or gradient text. Order is
room, liquid, text, frame, terminal, loader.

## 7. Motion
- Headlines rise from a mask: 0.9s `power4.out`, 0.08s stagger.
- Mono labels scramble once, under 0.5s. Row expand 0.45s. Hover 0.2s.
- Boxes press to 96%.
- Quantize 0.5s, in Bayer order.
- Hidden start states are set by JavaScript only, never by CSS.
- Reduced motion: no loader, smooth scroll, scramble or moving liquid.

## 8. Do and don't
- Do let type size carry hierarchy. Don't add a colour, a weight or an icon set.
- Don't use ember or ice outside the liquid.
- Don't replace the cursor, hijack scrolling or play sound.

## 9. Responsive
Hero breaks to three lines and work rows stack below 768px. Works from 360px with
no sideways scroll. All targets are at least 44px.
