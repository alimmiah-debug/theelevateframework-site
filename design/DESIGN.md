# DESIGN.md: The Elevate Framework (existing brand, documented)

This is a polish and standards pass, not a redesign. The tokens below are the ones already used on the live site (assets/styles.css and assets/redesign-physio.css). Nothing here changes the look.

## Colour tokens
| Token | Hex | Use |
|---|---|---|
| --bg-0 / --rd-b | #0B0D0F | Page base |
| --rd-c | #07090C | Deep dark sections |
| --bg-1 | #111315 | Header, theme colour |
| --rd-a | #0E1114 | Lifted dark |
| --rd-card | #15181C | Cards |
| --bg-2 / --rd-card-2 | #171A1E / #1B1F24 | Raised surfaces |
| --bg-3 | #1F2329 | Highest surface |
| --ink-primary | #F5F5F2 | Headings, main text |
| --ink-secondary | #C7CDD3 | Body text |
| --ink-muted | #8B939E | Small labels, meta |
| --accent | #00C8E3 | Cyan accent, buttons, links |
| --accent-hover | #24DDF5 | Hover |
| --accent-blue | #3B62FF | Decorative gradients only |
| --accent-ink | #07090C | Text on cyan buttons |

## Contrast (WCAG)
- #F5F5F2 on #0B0D0F: 17.8:1. #C7CDD3 on #0B0D0F: 12.2:1. #8B939E on #0B0D0F: 6.3:1, on #1F2329: 5.1:1. All pass AA for body text.
- #00C8E3 on #0B0D0F: 9.6:1. #07090C on #00C8E3 (button): 9.8:1.
- #3B62FF on dark is 3.3 to 4.2:1, so it is only used in decorative lines and gradients, never for text.

## Type
- Headings: Sora 600/700 (--font-display)
- Body: Inter 400/500/600 (--font-body)
- Italic accents: Instrument Serif italic (--font-serif)
- Labels and numbers: JetBrains Mono 400/500 (--font-mono)
- Hero title: clamp(2.35rem, 4.15vw, 3.72rem). Section titles: clamp(2rem, 3.8vw, 3.25rem).
- Fonts are now self-hosted from assets/fonts (latin subsets, the same files Google Fonts served), with font-display: swap. Sora and Inter are preloaded.

## Layout and components
- Container max 1220px; side padding clamp(20px, 4vw, 40px); header height 76px.
- Radii: 8 / 16 / 24px, cards 18 / 28px.
- Buttons: pill shaped; primary is cyan with dark text; ghost is outlined.
- Cards: dark panels with 1px light borders (rgba(255,255,255,0.08 to 0.16)).
- Focus: 2px cyan outline, 3px offset. Skip link appears on focus.

## Motion rules
- Hero canvas rings, scroll reveals, Lenis smooth scroll and GSAP on the homepage only.
- prefers-reduced-motion and the footer "Motion" switch stop movement; content stays visible (checked).
- Animate transform and opacity only.
