# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: students learning structured products and derivatives (engineering and business school students, people preparing for structuring or derivatives roles). They come to understand how a product works, check a formula, test themselves, and prepare for interviews. Secondary: recruiters and desk people who land on the About page.

## Product Purpose
StructuredPro explains structured products from the inside: the bond and the options a product is made of, then the final payoff. It exists so a student can go from "what is a call" to "why does an autocall pay more than a reverse convertible" with live charts, formulas and self-tests. Success: a student understands a product well enough to explain who is long what, and can answer the matching interview questions.

## Positioning
Built by someone who worked on structuring desks (SG CIB, Cross-Asset and Repack & SPV). Every product is decomposed into building blocks that link to their own interactive fiche, with prices computed in the browser (Black-Scholes, Monte Carlo, bond maths), not static pictures.

## Operating Context
Read on a laptop while studying or the evening before an interview; also on a phone between classes. Visitors jump between a product page, the fiche of one of its components and the glossary. Static site, opened from GitHub Pages or locally (file://).

## Capabilities and Constraints
- Static HTML, CSS and vanilla JavaScript, hash routing, no build step. Libraries from CDN: Chart.js, KaTeX, Lucide.
- Content (all kept in any redesign): Home, Products 101 (6 lessons with quick checks and simulators), Options & Bonds (44 interactive fiches), Products Library (20 products with payoff charts, scenarios, building blocks), Quiz (98 questions, Guess the Payoff game), Interview Prep (70 questions, mock interview), Resources (flashcards, glossary, formula sheet, history, credits), About me, Compliance.
- Progress (XP, badges, interview tracking) is kept in localStorage only.
- Light theme only. No emojis: icons from Lucide.
- Images come from Wikimedia Commons with credits shown.

## Brand Commitments
- Name: StructuredPro. Author: Reda Salhi.
- Light theme is required.
- Content language: English. Maths in LaTeX (KaTeX).

## Evidence on Hand
- Product data: data/products.js, data/instruments.js, data/quiz.js, data/interview.js.
- About page data and photos: data/about-data.js, assets/img/about/.
- Logos and photos with licences: assets/img/, credits in Resources.
- No testimonials, user numbers or press: do not invent any.

## Product Principles
1. Decompose before you explain: every product is shown as its bond and options.
2. Let the student play with the numbers: interactive beats static.
3. Say who is long what: precision over marketing language.
4. Everything is a self-test away: lessons, fiches and questions link to each other.
