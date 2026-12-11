# Structured Products - Professional Investment Solutions

A premium, client-ready onboarding and marketing website for Structured Products that sales teams can share with clients.

## Features

### Pages
- **Home**: Overview of structured products with featured products and asset class navigation
- **Products 101**: Educational content covering basics, building blocks, key terms, path dependency, and common misconceptions
- **Options & Bonds**: Library of 44 vanilla options, strategies, exotic options and bonds, each with interactive payoff plots, pricing (Black-Scholes, Monte Carlo, bond analytics) and LaTeX formulas
- **Products Library**: Full catalog with search, filters, and sorting (20 products across EQD, Rates, Credit)
- **Product Detail**: Comprehensive product pages with payoff charts, scenarios, risks, FAQs, and downloads
- **Compare**: Side-by-side comparison of up to 4 products
- **Quiz**: Interactive learning with 98 questions across difficulty levels and topics, including options and bonds
- **Desk Course**: a market-finance training for interviews, adapted and translated from a French equity and rates derivatives handbook. Six lines (markets and options, vanillas, exotics, volatility modelling, rates, quant toolkit), 16 modules, 77 lessons with full derivations, 35 interactive labs (Black-Scholes, CRR tree, delta hedging, Longstaff-Schwartz step by step, barriers, var swap replication, Breeden-Litzenberger, Dupire/Gatheral, uncertain vol, curve bootstrapping, Hull-White, CMS replication, finite differences), 42 explanatory figures in inline SVG (many interactive: EMTN flow stepper, autocall life simulator, finite-difference stencils, gamma convexity, vol target...), archival photos with credits, 75 interview drills and a checkpoint per module. Progress is saved locally
- **Interview Prep**: 70 structuring interview questions (paraphrased from candidate reports on Glassdoor, QuantVault, Quantt and CISI) with model answers, filters by topic and level, "I knew it / Review later" tracking, and a timed 5-question mock interview
- **Resources**: Glossary, downloadable PDFs, and quick reference guides
- **Compliance**: Full risk disclosures and suitability information

### Key Features
- **Sidebar navigation**: a menu button opens a drawer with every page grouped in collapsible sections (open state is remembered, the current page's section opens automatically), a search that also finds products and instruments (press `/`), and your level
- **Light theme** with scroll animations, an animated hero chart and Lucide icons
- **Gamification**: XP, levels, 10 badges, quiz streaks, a "Guess the Payoff" game, flashcards and a quick check at the end of each Products 101 lesson. Progress is kept in localStorage (`sp-progress-v1`)
- **Interactive lessons**: capital-protected note builder, path simulator with a knock-in barrier, volatility smile
- **History & figures**: a derivatives timeline and figures from Wikimedia Commons (credits on the Resources page)
- **Client/Sales Mode**: Toggle to show/hide technical details for different audiences
- **Interactive Charts**: Chart.js-powered payoff profile visualizations
- **PDF Generation**: Download product one-pagers, sales sheets, and quiz results
- **Network map design**: every product is a metro line and its bond and options are the stations; lines that share a component meet at an interchange, and stations are marked once opened
- **Responsive Design**: Desktop-first but fully mobile compatible
- **Accessibility**: Proper contrast, keyboard navigation support

## Quick Start

Simply open `index.html` in a web browser. No build process required.

```bash
# If you have a local server (optional)
npx serve .
# or
python -m http.server 8000
```

## Project Structure

```
├── index.html              # Main HTML file with all page sections
├── styles.css              # Complete CSS design system
├── script.js               # Application logic, routing, charts
├── charts.js               # Payoff plots of structured products
├── fundamentals.js         # Options & Bonds library: pricing, plots, KaTeX
├── experience.js           # Icons, animations, XP/badges, quick checks, games, flashcards
├── interview.js            # Interview Prep: question browser, tracking, mock interview
├── course.js               # Desk Course: course map, module view, drills, checkpoints, progress
├── course-labs.js          # Desk Course interactive labs (Chart.js, computed live)
├── course-figs.js          # Desk Course figures: inline SVG diagrams, some interactive
├── product-sim.js          # Product pages: simulate a life and 1,000 lives (the payoff, simulated) for all 20 products
├── home.js                 # Home page showcase: live course figure, payoff, pricer, interview and quiz tiles
├── metro.js                # Network map: products as metro lines, components as stations
├── about.js                # About me page: project charts, filters
├── assets/                 # favicon.svg and img/ (Wikimedia Commons images, logos/, interview/, about/)
├── data/
│   ├── products.js         # 20 structured products data model
│   ├── about-data.js       # Chart data of my projects (copied from site-reda/data.js)
│   ├── instruments.js      # 44 options, strategies, exotics and bonds
│   ├── quiz.js             # 98 quiz questions
│   ├── interview.js        # 70 interview questions, topics and sources
│   └── course-p1..p6.js    # Desk Course content, one file per part
└── README.md               # This file
```

## Products Included

### Equity Derivatives (EQD) - 14 Products
- Orion, Magnet, Enhanced Autocall, Darwin
- Phoenix, Phoenix Double, Phoenix Combo
- Athena/Apollon, Athena/Apollon Oxygen, Athena Daily
- Daily Accrual, Bonus Certificate, Airbag Bonus Certificate
- Outperformance

### Rates - 3 Products
- TARN Slope, ZC Digit Callable, Bearish Autocall Rate

### Credit - 2 Products
- CLN (Credit Linked Note), Leveraged CLN

## Adding New Products

Add a new product to `data/products.js`:

```javascript
{
  id: "product-id",
  name: "Product Name",
  asset_class: "EQD", // or "Rate" or "Credit"
  short_pitch: "One-line description",
  suitable_for: ["Investor type 1", "Investor type 2"],
  complexity: 3, // 1-5
  capital_protected: false,
  coupon_type: "conditional", // fixed, conditional, variable, etc.
  payoff_family: "autocall", // autocall, bonus, outperformance, etc.
  key_terms: {
    maturity: "3-5 years",
    coupon: "8-12%",
    // ... other terms
  },
  payoff_mechanics: [
    "Step 1 description",
    "Step 2 description"
  ],
  scenarios: {
    bull: { underlying: "+20%", return: "+15%", description: "..." },
    base: { underlying: "0%", return: "+10%", description: "..." },
    bear: { underlying: "-30%", return: "-30%", description: "..." }
  },
  risks: ["Risk 1", "Risk 2"],
  faq: [
    { q: "Question?", a: "Answer" }
  ],
  client_explanation: "Simple explanation for clients",
  sales_explanation: "Technical explanation for sales",
  sales_talking_points: ["Point 1", "Point 2"],
  chart_config: { type: "autocall", barrier: 65, coupon: 10 }
}
```

## Adding Quiz Questions

Add questions to `data/quiz.js`:

```javascript
{
  id: 51,
  question: "Your question here?",
  type: "multiple-choice", // or "true-false", "scenario"
  difficulty: "beginner", // beginner, intermediate, advanced
  tags: ["autocall", "barriers"], // for topic-based filtering
  choices: ["Option A", "Option B", "Option C", "Option D"],
  correct: 0, // index of correct answer
  explanation: "Explanation shown after answering"
}
```

## Technologies Used

- **HTML5/CSS3**: Semantic markup with CSS custom properties
- **Vanilla JavaScript**: No frameworks, ES6+ features
- **Chart.js**: Interactive payoff visualizations
- **KaTeX**: LaTeX formulas
- **Lucide**: open-source icon set (CDN)
- **Google Fonts**: Overpass (signage voice: UI, headings, line labels) and Source Serif 4 (reading column)

## Design System

### Colors
- Primary: `#4f46e5` (indigo), gradient to `#7c3aed` (violet) and `#ec4899` (pink)
- EQD: indigo · Rate: `#0d9488` (teal) · Credit: `#d97706` (amber)
- Background: `#f7f8fc`, text `#0f172a`

### Typography
- Headings: Plus Jakarta Sans, 700–800
- Body: Inter, 400, 1.65 line-height (tabular numbers for figures)

## Compliance Notes

This website includes:
- Clear "Not investment advice" disclaimers
- Issuer credit risk warnings throughout
- "Past performance" disclaimers on charts
- Full risk disclosure page
- Suitability guidance

## Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## License

For educational and marketing purposes. Not investment advice.
