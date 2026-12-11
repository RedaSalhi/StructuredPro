---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface brief: StructuredPro (whole site)

Scope: every page of index.html (home, Products 101, Options & Bonds, Products Library, product and instrument detail, Quiz, Interview Prep, Resources, About, Compliance) and the sidebar navigation.
Mode: read (with operate pockets: quiz, mock interview, simulators).
Audience: students learning structured products; secondary recruiters on About.
Job: understand a product by its bond and options, play with the numbers, test yourself.
Constraints: light theme only, all content kept, static HTML/CSS/JS, KaTeX, Chart.js, Lucide, no emojis.

## Direction contract

THESIS: A structured product is a metro line and its bond and options are the stations; lines that share a component cross at an interchange. Refuses the online-course default (white page, blue buttons, course cards, gradient hero).

OWN-WORLD: Off-white signage ground #fbfbf8, ink #15181f, hairline rules #dcdcd4. Line colours carry asset classes and always travel with their name: Equity red #d6262e, Rates blue #1c5fae, Credit green #008f58, Options violet #7a3ea0, Bonds ochre #d99a00. Overpass (signage voice) for UI, headings and line labels; Source Serif 4 for the reading column. Components: thick round-capped line strokes, white-ring stations, black interchange rings, pill line badges, square-cornered panels with 2px ink rules, no gradients, no glass, no glow.

STORY: The visitor sees the network, picks a line (a product), rides it station by station (bond, coupon, put), opens a station fiche to price it, and sees its progress marked on the map: filled read, ring not yet, flag where they stopped. Then tests themselves in the quiz or interview prep.

FIRST VIEWPORT: Masthead bar with the mark, current page pill and XP. Left column: one sentence title, a serif lead, two actions (Ride the first line, See all products), the line legend with counts. Right: the live network map drawn in SVG from the site's products and instruments, stations clickable, interchange on the zero-coupon bond.

FORM: Transit line diagram, candidate 7 of 7 (assigned), seed:957262bdcd7de7f9. Raises: ghost stations for unused components (from nixie challenger); progress as station marks not colour (from cutting bench); one fixed reading measure with flexing margins (from ice press); every line colour named and patterned (from cyclorama).

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
