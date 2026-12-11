---
name: StructuredPro
description: Structured products drawn as a transit network, where each product is a line and its bond and options are the stations.
colors:
  ink: "#15181f"
  signage-white: "#fbfbf8"
  panel-white: "#ffffff"
  platform-grey: "#f1f1eb"
  hairline: "#dcdcd4"
  text-secondary: "#353a45"
  muted: "#5b606b"
  line-equity: "#c91f28"
  line-equity-2: "#e8730f"
  line-equity-3: "#b5177d"
  line-equity-4: "#7b3b1e"
  line-rates: "#1c5fae"
  line-rates-2: "#4a9ad8"
  line-credit: "#00784a"
  line-options: "#7a3ea0"
  line-bonds: "#c98a00"
  rates-deep: "#123d70"
  flag-yellow: "#f6c22e"
  selection-yellow: "#f6d34a"
typography:
  display:
    fontFamily: "Overpass, -apple-system, sans-serif"
    fontSize: "clamp(2.2rem, 3.6vw, 3.2rem)"
    fontWeight: 900
    lineHeight: 1.03
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Overpass, -apple-system, sans-serif"
    fontSize: "clamp(2.2rem, 4vw, 3.2rem)"
    fontWeight: 900
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  section:
    fontFamily: "Overpass, -apple-system, sans-serif"
    fontSize: "clamp(1.7rem, 2.6vw, 2.3rem)"
    fontWeight: 900
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Overpass, -apple-system, sans-serif"
    fontSize: "1.22rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "1.06rem"
    fontWeight: 400
    lineHeight: 1.65
  ui:
    fontFamily: "Overpass, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.88rem"
    fontWeight: 700
    lineHeight: 1.2
  sign:
    fontFamily: "Overpass, -apple-system, sans-serif"
    fontSize: "0.72rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.08em"
rounded:
  sm: "3px"
  md: "4px"
  lg: "6px"
  xl: "8px"
  full: "9999px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
  2xl: "3rem"
  3xl: "4.5rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.panel-white}"
    rounded: "{rounded.full}"
    typography: "{typography.ui}"
  button-primary-hover:
    backgroundColor: "{colors.line-rates}"
    textColor: "{colors.panel-white}"
  button-secondary:
    backgroundColor: "{colors.panel-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    typography: "{typography.ui}"
  button-secondary-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.panel-white}"
  line-pill:
    backgroundColor: "{colors.line-equity}"
    textColor: "{colors.panel-white}"
    rounded: "{rounded.sm}"
    typography: "{typography.sign}"
    padding: "4px 8px"
  line-pill-bonds:
    backgroundColor: "{colors.line-bonds}"
    textColor: "{colors.ink}"
  panel:
    backgroundColor: "{colors.panel-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
  product-card:
    backgroundColor: "{colors.panel-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    typography: "{typography.title}"
  formula-card:
    backgroundColor: "{colors.panel-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
  nav-current:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.panel-white}"
    rounded: "{rounded.sm}"
    padding: "5px 10px"
  station:
    backgroundColor: "{colors.panel-white}"
    size: "34px"
    rounded: "{rounded.full}"
---

# Design System: StructuredPro

## Overview
**Creative North Star: "The Network Map"**

StructuredPro is drawn as a transit diagram. Every structured product is a line, every bond and option it is built from is a station on that line, and where two products share a component the lines cross at an interchange. The home page draws the network live in SVG from the product data; product pages ride a single line station by station; the sidebar, the history timeline, the intro cards and the progress bars all reuse the same vocabulary of thick coloured strokes and white-ringed stops.

The ground is signage white with ink rules, the way a station wall carries its map. Overpass is the signage voice for every label, heading and line name; Source Serif 4 carries the reading column so explanations read like a printed guide, not an interface. Colour is not decoration: a line's colour names its asset class, and its pattern (solid, cased, dashed) tells lines of the same class apart. Progress is shown as marks on stations (filled, ring, flag), never as colour alone.

The world rejects the online-course default: no gradient hero, no blue-button course cards, no glass, no glow, no tinted blobs, no dark theme.

**Key Characteristics:**
- Thick round-capped line strokes (12px on the map, 10 to 14px rails on panels) in asset-class colours.
- White stations with ink rings; interchanges get a heavier ring.
- 2px ink rules as the primary structural device; 1px hairlines inside.
- Nearly square panels (3px) and full pills for actions.
- Overpass for signs, Source Serif 4 for reading at a 68ch measure.
- Light theme only; Lucide icons, no emoji.

## Colors
A neutral station wall of off-white and ink, with saturated line colours that each name an asset class.

### Primary
- **Ink** (#15181f): All text headings, 2px rules, station rings, primary button fill, the current-page sign, dark panels (CTA band, featured quiz card).

### Line colours (asset classes)
- **Equity Red** (#c91f28): Equity line family (Autocall), asset badge `eqd`, the brand highlight and the section-opener rail.
- **Equity Orange** (#e8730f), **Equity Magenta** (#b5177d), **Equity Brown** (#7b3b1e): further equity lines (Reverse Convertible, Capital Protected, Bonus). Brown lives only in `metro.js` LINES.
- **Rates Blue** (#1c5fae): Rates family (TARN), links, focus ring, primary button hover. **Rates Deep** (#123d70) is the link hover.
- **Rates Sky** (#4a9ad8): second rates line (ZC Digit Callable).
- **Credit Green** (#00784a): Credit-Linked Note line, `credit` badge, bull scenarios, "known" interview cards.
- **Options Violet** (#7a3ea0): vanilla, strategy and exotic option badges; the Practice sidebar line.
- **Bonds Ochre** (#c98a00): bond badges, the history timeline rail, the XP icon, base scenarios. Always carries ink text, never white.

### Neutral
- **Signage White** (#fbfbf8): page ground, and the inner stroke of cased lines.
- **Panel White** (#ffffff): panels, cards, station fills.
- **Platform Grey** (#f1f1eb): hover fills, callouts, inactive bar tracks, chips.
- **Hairline** (#dcdcd4): 1px inner borders and dividers.
- **Text Secondary** (#353a45): serif body copy. **Muted** (#5b606b): sign labels, counts, captions.
- **Flag Yellow** (#f6c22e): the last-stop flag and its ring on strip stations only. **Selection Yellow** (#f6d34a): text selection.

### Named Rules
**The Named Line Rule.** A line colour never travels alone: every coloured stroke, badge or swatch appears with the line or asset-class name beside it, and lines in the same class differ by pattern (solid, cased, dashed), not hue alone.

**The Ink Before Colour Rule.** Structure is drawn in ink; colour is reserved for lines and asset classes. A coloured border on a generic panel is only allowed when it encodes a scenario or status (bull green, base ochre, bear red).

## Typography
**Display / UI Font:** Overpass (weights 400 to 900, fallback -apple-system, sans-serif). The signage voice: heavy, tight, slightly condensed, used for headings, labels, line names and buttons.
**Reading Font:** Source Serif 4 (400, 600, italic 400, optical sizes 8 to 60, fallback Georgia). The guidebook voice for lessons, product pitches, answers, glossary definitions and leads.

### Hierarchy
- **Display** (900, clamp(2.2rem, 3.6vw, 3.2rem), line-height 1.03, -0.03em): the home title only; 1.85rem on phones.
- **Headline** (900, clamp(2.2rem, 4vw, 3.2rem), -0.02em): page header h1 and line-header h1 (clamp(2rem, 3.6vw, 3rem), line-height 1.05).
- **Section** (900, clamp(1.7rem, 2.6vw, 2.3rem)): home section openers, centred under a station sign.
- **Title** (800, 1.22rem product cards; 1.05rem compact cards): card titles.
- **Body** (Source Serif 4 400, 1.06rem, line-height 1.65, max 68ch): the reading column. Leads run 1.08 to 1.12rem.
- **UI** (Overpass 700, 0.88 to 1rem): legend lines, strip station names (800, 1.02rem), buttons (800).
- **Sign** (Overpass 800, 0.72rem, 0.08em, uppercase): data labels in sign tables, legend asset groups, HUD captions, complexity label. Line pills use 0.72rem at 0.06em.

### Named Rules
**The Two Voices Rule.** Overpass signs, Source Serif reads. Anything a student reads as a sentence is serif; anything they scan, click or count is Overpass.

**The Tabular Count Rule.** Every number that is counted or compared (XP, stats, legend counts, HUD figures) uses `font-variant-numeric: tabular-nums`.

## Layout
- Content container 1240px (`--max-width`); the home hero widens to 1360px in a 5fr / 8fr grid (copy left, network map right).
- Reading paragraphs cap at 68ch (`--measure`); leads at 46 to 62ch.
- Spacing scale: 0.25, 0.5, 1, 1.5, 2, 3, 4.5rem. Panels pad 1.5rem (`lg`) on content, 2rem on line headers.
- Masthead height 64px.
- Breakpoints used by the world: 900px (hero stacks to one column, map scrolls horizontally at min 760px), 700px (strips turn vertical, intro line turns vertical, hero reorders to title, lead, actions, map, legend, key), 420px (sign rows go single column).
- Figures sit in ink-ruled sign rows (2px ink top and bottom, 1px hairline dividers) rather than in separate stat cards.

## Elevation & Depth
Flat by default. Depth comes from ink rules and line rails, not shadows. Panels carry `box-shadow: none`; a soft ink-tinted shadow appears only on hover or on floating layers.

**Shadow Vocabulary**
- `--shadow-sm` (0 1px 2px rgba(21,24,31,0.06)): small lifts on legacy components.
- `--shadow-md` (0 3px 8px rgba(21,24,31,0.07)): card hover, avatars.
- `--shadow-lg` (0 10px 24px rgba(21,24,31,0.10)): the open sidebar and toasts.

### Named Rules
**The Rule Not Shadow Rule.** Separation is a 2px ink rule or a coloured rail. Shadows are ink-tinted, soft, and never coloured halos or glows.

## Shapes
- Panels are nearly square (3px, `rounded.sm`); formula cards, inputs, toasts and nav buttons 4px; product hero and CTA band 6px.
- Actions and chips are full pills (9999px); line pills and asset badges are 3px signs.
- Circles are reserved for stations: 22 to 34px white discs with 4 to 7px ink rings.
- Line strokes have round caps and joins; dashed lines use butt caps.
- Photographs are square-cut (radius 0), usually sitting on a 10px ink bar.

## Components

### Buttons
Heavy pills that read like a ticket gate. Overpass 800, full radius, 2px border. **Primary:** ink fill, white text; hover turns Rates Blue. **Secondary:** white fill, ink border and text; hover inverts to ink. On dark panels the secondary is solid white. Active state scales to 0.97. Focus: 3px Rates Blue outline, 2px offset.

### Line pills and asset badges
Small uppercase signs (0.72rem, 800, 0.06em, 4px 8px, 3px radius) filled with the line colour and white text; bonds badges take ink text. A line pill may carry its asset class after a 1px current-colour divider. Clickable pills inside "Change for" lists link to the other line.

### Panels and cards
White, 3px radius, 1px hairline border with a 2px ink top rule. Hover darkens the border to ink.

### Product card (signature)
A station on its line: a 10px rail in the product's line colour across the top, a 22px white station with a 4px ink ring straddling it, line pill, Overpass title, serif pitch, and a footer under a 2px ink rule holding the complexity meter (dots on a hairline track; active dots ringed in ink). Station scales to 1.18 on hover and focus.

### Line header (signature)
The product or instrument hero: a 14px rail in the line colour across the top edge, a 30px station with a 6px ink ring at its start, headline, serif pitch, and a sign table of key terms (sign labels above 700-weight values, hairline row rules, 2px ink top).

### Line strip (signature)
The product page's own line: a 12px rail (cased lines add a 4px signage-white core, dashed lines use 20px dashes with 8px gaps), stations of 34px with a 5px ink ring (7px at interchanges). Opened stations get an ink centre; the last stop gets a 4px flag-yellow ring. Interchanges list "Change for" line pills. Turns vertical below 700px.

### Network map (signature)
SVG at viewBox 1000x620: 12px line strokes, white 9px-radius stations with 4px ink rings (13px radius, 5.5px ring at interchanges), labels in Overpass 700 with a signage-white halo, line-name badges in the line colour, with a solid white inner frame for cased lines and a dashed one for dashed lines. Hovering a line or legend entry dims others to 0.16; hovering a station lights every line through it. Lines draw in over 1.4s, staggered 80ms, only when motion is allowed.

### Navigation
Masthead: white, 2px ink bottom rule, current page as an ink sign, XP as a 2px ink-outlined pill. Sidebar: each group is a line (6px rail in the group's colour: Learn red, Practice violet, Career blue, Reference green), each link a 24px station; the active link fills its station and goes 800.

### Inputs
Overpass, 2px hairline border, 4px radius; focus turns the border ink with no glow.

### Formula card
White panel, 2px ink border, 4px radius, KaTeX inside, with an ink label.

## Do's and Don'ts

### Do:
- **Do** draw every new grouping as a line: a coloured rail (6 to 14px) with white, ink-ringed stations.
- **Do** pair each line colour with its name and, within an asset class, a distinct pattern (solid, cased, dashed).
- **Do** mark progress on stations: ink centre for opened, empty ring for not yet, flag yellow (#f6c22e) for the last stop.
- **Do** set reading copy in Source Serif 4 at a 68ch measure and everything scanned or clicked in Overpass.
- **Do** separate figures with 2px ink rules and 1px hairlines (#dcdcd4) in sign rows.
- **Do** put ink text on Bonds Ochre (#c98a00).
- **Do** gate line-drawing and fade animations behind `prefers-reduced-motion: no-preference`.

### Don't:
- **Don't** use gradients, glass, backdrop blur, glows or tinted blobs on any surface.
- **Don't** introduce a dark theme or emoji; icons come from Lucide.
- **Don't** use a line colour outside lines, asset-class signs and wayfinding groups (sidebar groups, quiz modes, journey bars), and never as the only signal of state.
- **Don't** round panels beyond 6px or make stations anything but circles.
- **Don't** add coloured or hard-offset shadows; the only shadows are the three soft ink-tinted steps.
