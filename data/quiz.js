// Quiz Question Bank
// Optional fields: `link` (Options & Bonds instrument id). Text may contain LaTeX between \( \).
const QUIZ_QUESTIONS = [
  // BEGINNER QUESTIONS (1-15)
  {
    id: 1,
    question: "What is a structured product?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["basics", "fundamentals"],
    choices: [
      "A simple stock investment",
      "A pre-packaged investment combining derivatives with traditional assets",
      "A type of mutual fund",
      "A government bond"
    ],
    correct: 1,
    explanation: "Structured products combine traditional investments (like bonds) with derivative components (like options) to create customized risk-return profiles."
  },
  {
    id: 2,
    question: "What are the two main building blocks of most structured products?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["basics", "fundamentals"],
    choices: [
      "Stocks and mutual funds",
      "Real estate and commodities",
      "A bond component and an option component",
      "ETFs and index funds"
    ],
    correct: 2,
    explanation: "Most structured products are built using a bond (for capital protection or income) and options (for exposure to underlying performance)."
  },
  {
    id: 3,
    question: "What is a 'barrier' in a structured product?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["barriers", "key-terms"],
    choices: [
      "A minimum investment amount",
      "A price level that triggers specific payoff conditions",
      "A restriction on selling the product",
      "The maximum return possible"
    ],
    correct: 1,
    explanation: "A barrier is a predetermined price level of the underlying asset. If the price crosses this level, it triggers specific payoff conditions (e.g., loss of capital protection)."
  },
  {
    id: 4,
    question: "What does 'autocall' mean?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["autocall", "key-terms"],
    choices: [
      "The product automatically reinvests dividends",
      "The product may redeem early if certain conditions are met",
      "The investor can call back their investment anytime",
      "The issuer must call investors monthly"
    ],
    correct: 1,
    explanation: "Autocall (automatic call) means the product will automatically redeem early and return capital plus coupons if the underlying meets certain conditions (typically at or above a specified level on observation dates)."
  },
  {
    id: 5,
    question: "What is 'capital protection' in structured products?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["capital-protection", "key-terms"],
    choices: [
      "Government insurance on your investment",
      "A guarantee that you'll never lose money",
      "A feature that protects some or all of your initial investment at maturity",
      "Protection against inflation"
    ],
    correct: 2,
    explanation: "Capital protection means that at maturity, you receive back a predetermined percentage of your initial investment (often 100%), regardless of how the underlying performs. This is subject to issuer credit risk."
  },
  {
    id: 6,
    question: "What is a 'coupon' in the context of structured products?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["coupons", "key-terms"],
    choices: [
      "A discount code for buying the product",
      "A periodic payment made to the investor",
      "The fee charged by the issuer",
      "The minimum holding period"
    ],
    correct: 1,
    explanation: "A coupon is a periodic payment (often annual or quarterly) made to investors. In structured products, coupons can be fixed, conditional (dependent on underlying performance), or variable."
  },
  {
    id: 7,
    question: "What is 'issuer risk'?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["risks", "fundamentals"],
    choices: [
      "The risk that the product's strategy doesn't work",
      "The risk that the issuer cannot fulfill its payment obligations",
      "The risk of the underlying asset declining",
      "The risk of early redemption"
    ],
    correct: 1,
    explanation: "Issuer risk (credit risk) is the risk that the financial institution that issued the structured product may default and be unable to make promised payments, regardless of how the underlying performs."
  },
  {
    id: 8,
    question: "What is the 'underlying' in a structured product?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["basics", "key-terms"],
    choices: [
      "The hidden fees in the product",
      "The bond component of the structure",
      "The asset or index that the product's returns are linked to",
      "The minimum investment required"
    ],
    correct: 2,
    explanation: "The underlying is the asset, index, rate, or reference that determines the product's returns. Common underlyings include equity indices (S&P 500), single stocks, interest rates, or credit references."
  },
  {
    id: 9,
    question: "True or False: Structured products are always 100% capital protected.",
    type: "true-false",
    difficulty: "beginner",
    tags: ["capital-protection", "misconceptions"],
    choices: ["True", "False"],
    correct: 1,
    explanation: "False. Many structured products have partial or no capital protection. Products like autocalls and barrier products put capital at risk if certain conditions are met."
  },
  {
    id: 10,
    question: "What is 'maturity' in a structured product?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["basics", "key-terms"],
    choices: [
      "How old the product is",
      "The date when the product ends and final payoff is determined",
      "The time until you can sell the product",
      "The rating of the product's sophistication"
    ],
    correct: 1,
    explanation: "Maturity is the predetermined date when the structured product ends, and the final payoff is calculated and paid to investors. This is typically 1-7 years from issuance."
  },
  {
    id: 11,
    question: "What does 'worst-of' mean in a structured product?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["worst-of", "payoff-mechanics"],
    choices: [
      "The product has the worst terms in the market",
      "Returns are linked to the worst performing asset in a basket",
      "The product performs worst in down markets",
      "The lowest coupon scenario"
    ],
    correct: 1,
    explanation: "Worst-of means the product's payoff is determined by the worst performing underlying in a basket of assets. If one stock falls 40% while others rise, your return is based on the -40%."
  },
  {
    id: 12,
    question: "What is a 'participation rate'?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["participation", "key-terms"],
    choices: [
      "The percentage of investors who bought the product",
      "The percentage of the underlying's gains that you receive",
      "The fee percentage",
      "The probability of early redemption"
    ],
    correct: 1,
    explanation: "Participation rate determines how much of the underlying's positive performance you receive. For example, with 80% participation and the underlying up 20%, you gain 16% (80% × 20%)."
  },
  {
    id: 13,
    question: "True or False: You can always sell a structured product at any time at full value.",
    type: "true-false",
    difficulty: "beginner",
    tags: ["liquidity", "risks"],
    choices: ["True", "False"],
    correct: 1,
    explanation: "False. Structured products often have limited secondary market liquidity. If you need to sell before maturity, you may receive less than the original investment, depending on market conditions."
  },
  {
    id: 14,
    question: "Which asset class do Phoenix and Athena products typically belong to?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["products", "asset-class"],
    choices: [
      "Credit",
      "Rates",
      "Equity Derivatives (EQD)",
      "Commodities"
    ],
    correct: 2,
    explanation: "Phoenix and Athena are equity derivative (EQD) products. They are autocall structures linked to equity underlyings like stock indices or individual stocks."
  },
  {
    id: 15,
    question: "What is a CLN?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["credit", "products"],
    choices: [
      "Capital Loss Note",
      "Credit Linked Note",
      "Callable Leveraged Note",
      "Coupon Level Notification"
    ],
    correct: 1,
    explanation: "CLN stands for Credit Linked Note. It's a structured product that pays enhanced coupons in exchange for taking on the credit risk of a reference entity (like a corporation)."
  },

  // INTERMEDIATE QUESTIONS (16-35)
  {
    id: 16,
    question: "In a Phoenix autocall, what is the 'memory' feature?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["phoenix", "autocall", "memory"],
    choices: [
      "The product remembers past market highs",
      "Missed coupons accumulate and are paid when the barrier is recovered",
      "The barrier level is stored and never changes",
      "The product tracks your previous investments"
    ],
    correct: 1,
    explanation: "The memory feature means that if a coupon is missed because the underlying is below the coupon barrier, that coupon accumulates. When the underlying later recovers above the barrier, all accumulated unpaid coupons are paid out together."
  },
  {
    id: 17,
    question: "What is the difference between European and American barrier observation?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["barriers", "observation"],
    choices: [
      "European products are only sold in Europe",
      "European barriers are checked only at maturity; American barriers are monitored continuously",
      "American barriers have higher levels",
      "There is no difference"
    ],
    correct: 1,
    explanation: "European barrier observation means the barrier is only checked at maturity. American (or continuous) barrier observation means the barrier is monitored throughout the product's life, including intraday."
  },
  {
    id: 18,
    question: "A Bonus Certificate has a 65% barrier and 120% bonus level. The underlying never touches the barrier and ends at +5%. What do you receive?",
    type: "scenario",
    difficulty: "intermediate",
    tags: ["bonus", "scenarios"],
    choices: [
      "105% (the underlying return)",
      "120% (the bonus level)",
      "100% (just your capital)",
      "65% (the barrier level)"
    ],
    correct: 1,
    explanation: "Since the barrier was never touched and the underlying ended above initial level but below the bonus, you receive the bonus level of 120%. The bonus provides a minimum return when the underlying performs modestly."
  },
  {
    id: 19,
    question: "What is the main advantage of an airbag feature?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["airbag", "protection"],
    choices: [
      "It prevents the barrier from ever being touched",
      "It reduces losses by calculating them from the barrier level, not 100%",
      "It doubles the coupon when markets fall",
      "It automatically sells the product before losses occur"
    ],
    correct: 1,
    explanation: "An airbag feature softens the impact when the barrier is breached. Instead of losing the full decline (e.g., 50% if underlying is at 50%), losses are calculated from the barrier level. If barrier is 60% and underlying is 50%, loss is (60-50)/60 = 16.7%."
  },
  {
    id: 20,
    question: "In a Daily Accrual product, what determines the coupon received?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["accrual", "coupons"],
    choices: [
      "The underlying's final level only",
      "The number of days the underlying stayed above the accrual barrier",
      "The issuer's discretion",
      "A fixed rate regardless of performance"
    ],
    correct: 1,
    explanation: "Daily Accrual products pay a coupon proportional to the number of days the underlying was above the accrual barrier. If above barrier 180 out of 365 days, you receive approximately half the maximum annual coupon."
  },
  {
    id: 21,
    question: "What does a 'worst-of' basket product offer compared to a single underlying?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["worst-of", "correlation"],
    choices: [
      "Lower coupon but better protection",
      "Higher coupon but increased risk from correlation",
      "Same coupon with diversification benefits",
      "Lower risk due to diversification"
    ],
    correct: 1,
    explanation: "Worst-of products offer higher coupons because you're being compensated for correlation risk. However, diversification doesn't help – one poor performer can cause losses even if others do well."
  },
  {
    id: 22,
    question: "An Enhanced Autocall has an autocall barrier of 100% and protection barrier of 65%. On observation, the underlying is at 90%. What happens?",
    type: "scenario",
    difficulty: "intermediate",
    tags: ["autocall", "scenarios"],
    choices: [
      "The product autocalls with full coupon",
      "The product continues to the next observation",
      "The investor loses 10%",
      "The product immediately matures"
    ],
    correct: 1,
    explanation: "Since the underlying (90%) is below the autocall barrier (100%), the product does not call. It continues to the next observation date. No loss occurs yet since the protection barrier hasn't been breached."
  },
  {
    id: 23,
    question: "What is TARN in the context of structured products?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["rates", "tarn"],
    choices: [
      "Total Asset Return Note",
      "Target Redemption Note",
      "Tax Adjusted Return Note",
      "Term Adjusted Rate Note"
    ],
    correct: 1,
    explanation: "TARN stands for Target Redemption Note. It accumulates coupons over time and automatically redeems when the total coupon paid reaches a predetermined target (e.g., 40% total)."
  },
  {
    id: 24,
    question: "What drives the coupon in a TARN Slope product?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["rates", "tarn", "yield-curve"],
    choices: [
      "The absolute level of interest rates",
      "The steepness of the yield curve (difference between long and short rates)",
      "Equity market performance",
      "Credit spreads"
    ],
    correct: 1,
    explanation: "TARN Slope products pay coupons based on the yield curve slope – typically the difference between a long-term rate (10Y) and short-term rate (2Y). A steeper curve means higher coupons."
  },
  {
    id: 25,
    question: "In a CLN, what happens if a credit event occurs?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["credit", "cln"],
    choices: [
      "The coupon rate increases",
      "The product continues unchanged",
      "The investor receives the recovery value, losing a significant portion of capital",
      "The issuer must replace the reference entity"
    ],
    correct: 2,
    explanation: "If a credit event (like default) occurs, the CLN accelerates and the investor receives only the recovery value – typically around 40% of face value. The remaining ~60% is lost."
  },
  {
    id: 26,
    question: "What is the key difference between a regular CLN and a Leveraged CLN?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["credit", "leverage"],
    choices: [
      "Leveraged CLN has longer maturity",
      "Leveraged CLN multiplies credit exposure, amplifying both gains and losses",
      "Leveraged CLN has better credit quality",
      "There is no meaningful difference"
    ],
    correct: 1,
    explanation: "A Leveraged CLN provides 2-5x credit exposure relative to the investment. This means higher coupons, but losses from credit events are also multiplied – potentially losing 100% of principal on a partial default."
  },
  {
    id: 27,
    question: "What is a 'digital' payoff?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["digitals", "payoff-mechanics"],
    choices: [
      "A payoff delivered electronically",
      "An all-or-nothing payoff based on whether a condition is met",
      "A payoff calculated using digital technology",
      "A variable payoff based on digits of the underlying price"
    ],
    correct: 1,
    explanation: "A digital (or binary) payoff is all-or-nothing. If a condition is met (e.g., underlying above 100%), you receive a fixed payout. If not met, you receive nothing. There's no partial payment."
  },
  {
    id: 28,
    question: "An Outperformance certificate has 150% participation. The underlying rises 20%. What is your return?",
    type: "scenario",
    difficulty: "intermediate",
    tags: ["outperformance", "scenarios"],
    choices: [
      "20%",
      "30% (150% × 20%)",
      "50%",
      "150%"
    ],
    correct: 1,
    explanation: "With 150% participation, your return is 1.5 times the underlying's positive return. So 20% × 150% = 30% return."
  },
  {
    id: 29,
    question: "In an Outperformance certificate, if the underlying falls 20%, what happens?",
    type: "scenario",
    difficulty: "intermediate",
    tags: ["outperformance", "scenarios"],
    choices: [
      "You lose 30% (leveraged loss)",
      "You lose 20% (1:1 downside)",
      "You lose nothing (capital protected)",
      "You lose 10% (reduced downside)"
    ],
    correct: 1,
    explanation: "Outperformance certificates typically have 1:1 participation on the downside. The leverage only applies to gains, not losses. So a 20% fall means a 20% loss."
  },
  {
    id: 30,
    question: "What is the 'Darwin' feature that makes the product 'adapt' over time?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["darwin", "autocall"],
    choices: [
      "The autocall condition evolves from worst-of to basket to best-of over time",
      "The coupon automatically increases with inflation",
      "The underlying changes based on performance",
      "The product switches underlyings if one fails"
    ],
    correct: 0,
    explanation: "In the Darwin structure, the autocall condition evolves: it starts with a worst-of test, then a basket test, and eventually a best-of test. This makes redemption more likely over time while keeping the memory coupon feature."
  },
  {
    id: 31,
    question: "Why might a ZC Digit Callable be called by the issuer?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["rates", "callable"],
    choices: [
      "The investor requested early redemption",
      "Interest rates move making the expected payout unfavorable to the issuer",
      "The product reached maturity",
      "Regulation requires it"
    ],
    correct: 1,
    explanation: "If interest rates move such that the digital payout becomes likely (rates in the favorable range), the issuer may choose to call the product early to avoid paying the large digital bonus."
  },
  {
    id: 32,
    question: "What is path dependency?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["path-dependency", "key-terms"],
    choices: [
      "The product follows a predetermined payment schedule",
      "The final payoff depends on the underlying's journey, not just the ending level",
      "The investor must follow a specific investment path",
      "The barrier level changes based on the path taken"
    ],
    correct: 1,
    explanation: "Path dependency means the payoff depends on how the underlying moved during the product's life, not just where it ends. Products with continuous barriers, daily accruals, or early autocall features are path dependent."
  },
  {
    id: 33,
    question: "A Phoenix Combo references 3 stocks. At observation: Stock A is +15%, Stock B is +5%, Stock C is -25%. The coupon barrier is -30%. What happens?",
    type: "scenario",
    difficulty: "intermediate",
    tags: ["worst-of", "scenarios"],
    choices: [
      "No coupon paid (one stock is down)",
      "Coupon is paid (worst performer is above coupon barrier)",
      "Partial coupon based on average",
      "Product autocalls"
    ],
    correct: 1,
    explanation: "In a worst-of structure, you check the worst performer: Stock C at -25%. Since -25% is above the coupon barrier of -30%, the coupon is paid. The coupon barrier provides a cushion."
  },
  {
    id: 34,
    question: "What is the main risk consideration when comparing structured products to direct underlying investment?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["risks", "comparison"],
    choices: [
      "Structured products are always riskier",
      "Direct investment is always riskier",
      "Structured products add issuer credit risk and may limit upside for downside protection",
      "There are no meaningful differences"
    ],
    correct: 2,
    explanation: "Structured products add issuer credit risk (you depend on the issuer's ability to pay). They often trade upside potential (through caps or participation rates) for downside protection features."
  },
  {
    id: 35,
    question: "In Athena Daily, why might frequent observation be both a benefit and a risk?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["daily", "autocall"],
    choices: [
      "Benefit: More chances to autocall early. Risk: May call very quickly with minimal coupon",
      "Benefit: Higher coupon. Risk: More fees",
      "Benefit: Lower barrier. Risk: Higher complexity",
      "Benefit: Better liquidity. Risk: Issuer may default"
    ],
    correct: 0,
    explanation: "Daily observation means the product can autocall as soon as the underlying hits the barrier, maximizing chances of early redemption. However, if it calls after just a few days, you receive minimal coupon and face reinvestment risk."
  },

  // ADVANCED QUESTIONS (36-50)
  {
    id: 36,
    question: "A Bearish Autocall Rate product has a call trigger when the 10Y rate falls below 2.5%. Current 10Y is 3.5%. What market view does this product suit?",
    type: "scenario",
    difficulty: "advanced",
    tags: ["rates", "market-view"],
    choices: [
      "Rates will rise significantly",
      "Rates will fall, benefiting from an easing cycle",
      "Rates will stay stable",
      "Rates will become negative"
    ],
    correct: 1,
    explanation: "Bearish Autocall Rate profits when rates fall. The investor benefits from declining rates (like during central bank easing). 'Bearish' on rates means expecting rates to decrease."
  },
  {
    id: 37,
    question: "Why do worst-of basket products typically have higher coupons than single-underlying products?",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["worst-of", "correlation", "pricing"],
    choices: [
      "They have longer maturities",
      "Diversification reduces risk for the issuer",
      "Investors are compensated for correlation risk and worst-of optionality",
      "The underlyings are more volatile"
    ],
    correct: 2,
    explanation: "Worst-of products sell correlation. Lower correlation = higher probability that one stock diverges negatively = higher premium = higher coupon. Investors are paid for taking this 'worst-of' risk."
  },
  {
    id: 38,
    question: "An airbag bonus certificate has barrier 65%, bonus 115%, and airbag. The barrier is touched and the underlying ends at 50%. What is the loss?",
    type: "scenario",
    difficulty: "advanced",
    tags: ["airbag", "calculations"],
    choices: [
      "-50% (full underlying decline)",
      "-23.1% (calculated as (65-50)/65)",
      "-35% (100-65)",
      "-15% (barrier to underlying difference)"
    ],
    correct: 1,
    explanation: "With airbag, when barrier is breached, loss is calculated from the barrier level: (Barrier - Final) / Barrier = (65 - 50) / 65 = 23.1%. This is much better than the 50% loss without airbag."
  },
  {
    id: 39,
    question: "What is 'Vega' exposure in the context of structured products?",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["greeks", "pricing"],
    choices: [
      "Sensitivity to underlying price movement",
      "Sensitivity to changes in implied volatility",
      "Sensitivity to interest rate changes",
      "Sensitivity to time decay"
    ],
    correct: 1,
    explanation: "Vega measures sensitivity to implied volatility changes. Many structured products have Vega exposure because they contain options. Higher implied volatility generally increases option values."
  },
  {
    id: 40,
    question: "In pricing terms, why does capital protection typically reduce participation rates?",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["pricing", "structuring"],
    choices: [
      "Regulators require lower participation with protection",
      "Protected products have shorter maturities",
      "The cost of the zero-coupon bond for protection consumes premium, leaving less for upside options",
      "Participation is always 100% with protection"
    ],
    correct: 2,
    explanation: "Capital protection requires buying a zero-coupon bond to guarantee principal. This uses most of the investment amount, leaving limited funds to buy call options for upside participation, hence lower participation rates."
  },
  {
    id: 41,
    question: "A CLN references Company X. The product also has issuer risk from Bank Y. What is this called?",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["credit", "risks"],
    choices: [
      "Correlation risk",
      "Double credit exposure or dual credit risk",
      "Leverage risk",
      "Basis risk"
    ],
    correct: 1,
    explanation: "CLNs have 'double credit' exposure: you lose money if either the reference entity (Company X) defaults OR if the issuer (Bank Y) defaults. Both credit risks stack."
  },
  {
    id: 42,
    question: "What is 'CS01' in credit-linked structured products?",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["credit", "greeks"],
    choices: [
      "The first credit scenario in modeling",
      "Credit sensitivity - change in value for 1bp move in credit spread",
      "Credit Score Level 1",
      "Collateral Security Type 01"
    ],
    correct: 1,
    explanation: "CS01 (Credit Spread 01) measures how much a product's value changes for a 1 basis point change in credit spreads. It's the credit equivalent of duration in interest rate products."
  },
  {
    id: 43,
    question: "In a Phoenix Double, the underlying is at 85% on observation. The coupon barrier is 70%, double barrier is 100%. What coupon is paid?",
    type: "scenario",
    difficulty: "advanced",
    tags: ["phoenix-double", "scenarios"],
    choices: [
      "No coupon (below 100%)",
      "Base coupon only (above 70%, below 100%)",
      "Double coupon (above 70%)",
      "Half of base coupon"
    ],
    correct: 1,
    explanation: "At 85%, the underlying is above the coupon barrier (70%) so the base coupon is paid. But it's below the double barrier (100%), so the enhanced 'double' coupon is not triggered."
  },
  {
    id: 44,
    question: "Why might a structured product's secondary market price be significantly below par even if barriers haven't been touched?",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["liquidity", "pricing"],
    choices: [
      "The product has already paid its coupons",
      "Mark-to-market losses from underlying decline, even if barrier intact, plus liquidity spreads",
      "The issuer decides the price arbitrarily",
      "Par value decreases over time"
    ],
    correct: 1,
    explanation: "Secondary market prices reflect current market conditions. Even if barriers are intact, a declining underlying increases the probability of future barrier breach, reducing the product's value. Add bid-ask spreads and limited liquidity, and prices can fall significantly below par."
  },
  {
    id: 45,
    question: "What is 'gap risk' in the context of barrier products?",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["barriers", "risks"],
    choices: [
      "The risk of delays in coupon payments",
      "The risk of the underlying 'jumping' through the barrier without touching it exactly",
      "The gap between the barrier and the strike",
      "The time gap between observation dates"
    ],
    correct: 1,
    explanation: "Gap risk is the risk that the underlying opens below the barrier after an overnight gap or sudden market move, without ever trading exactly at the barrier level. This can cause losses even with seemingly adequate cushion."
  },
  {
    id: 46,
    question: "In a TARN Slope, cumulative coupons are at 35% and the target is 40%. What happens if the next annual coupon would be 8%?",
    type: "scenario",
    difficulty: "advanced",
    tags: ["tarn", "scenarios"],
    choices: [
      "Full 8% coupon paid, product continues",
      "5% coupon paid (to reach target), product redeems at par",
      "8% coupon paid, then product redeems",
      "Product waits until exactly 40% can be reached"
    ],
    correct: 1,
    explanation: "TARNs typically cap the final coupon at the amount needed to reach the target. With 35% accumulated and 40% target, only 5% more is paid. The product then redeems at par since the target is reached."
  },
  {
    id: 47,
    question: "What does 'Gamma' clustering around observation dates mean for autocall products?",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["greeks", "autocall"],
    choices: [
      "The product becomes more liquid near observation dates",
      "Delta sensitivity increases sharply as observations approach, especially near the barrier",
      "Coupons are clustered around specific dates",
      "The product's complexity increases"
    ],
    correct: 1,
    explanation: "Gamma (rate of change of Delta) spikes near observation dates, especially when the underlying is close to the autocall barrier. Small moves in the underlying near barrier/observation can cause large value swings."
  },
  {
    id: 48,
    question: "A Leveraged CLN has 3x leverage. The reference entity defaults with 40% recovery. What is the investor's loss?",
    type: "scenario",
    difficulty: "advanced",
    tags: ["leverage", "credit", "calculations"],
    choices: [
      "60% (standard loss)",
      "100% (leveraged loss caps at full principal)",
      "180% (3x the loss)",
      "20% (leveraged recovery)"
    ],
    correct: 1,
    explanation: "With 3x leverage and 60% loss per unit of exposure (100% - 40% recovery), the leveraged loss would be 180%. But losses are capped at 100% of principal. So the investor loses everything."
  },
  {
    id: 49,
    question: "What is the key difference between Athena and Athena Oxygen?",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["athena", "airbag", "comparison"],
    choices: [
      "Athena Oxygen has continuous observation",
      "Athena Oxygen includes an airbag feature for softer losses below barrier",
      "Athena Oxygen has higher coupons",
      "Athena Oxygen has memory feature"
    ],
    correct: 1,
    explanation: "Athena Oxygen adds an airbag feature. If the barrier is breached, losses are calculated from the barrier level rather than 100%, significantly reducing the impact of large drawdowns."
  },
  {
    id: 50,
    question: "Why is 'convexity adjustment' important in CMS-linked products like TARN Slope?",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["rates", "pricing", "advanced-concepts"],
    choices: [
      "It adjusts for currency conversion",
      "It accounts for the non-linear relationship between forward rates and the expected payment",
      "It corrects for inflation",
      "It adjusts the target redemption level"
    ],
    correct: 1,
    explanation: "CMS (Constant Maturity Swap) rates have convexity vs forward rates. Because CMS coupons depend on where rates are, not where forwards predict, a convexity adjustment is needed for accurate pricing. This is a technical but important pricing consideration."
  },

  // ==========================================================
  // OPTIONS & BONDS (51-96)
  // Questions and explanations may contain LaTeX between \( \).
  // `link` points to the related page in Options & Bonds.
  // ==========================================================

  // ---------- Vanilla options ----------
  {
    id: 51,
    question: "What does the buyer of a call option acquire?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["options", "basics"],
    choices: [
      "The obligation to buy the underlying at the strike",
      "The right, but not the obligation, to buy the underlying at the strike",
      "The right to sell the underlying at the strike",
      "A share of the issuer's capital"
    ],
    correct: 1,
    explanation: "A call gives the right (not the obligation) to buy at the strike. The seller of the call carries the obligation.",
    link: "call"
  },
  {
    id: 52,
    question: "What is the payoff at expiry of a put with strike \\(K\\)?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["options", "basics"],
    choices: [
      "\\(\\max(S_T - K, 0)\\)",
      "\\(\\max(K - S_T, 0)\\)",
      "\\(K - S_T\\)",
      "\\(|S_T - K|\\)"
    ],
    correct: 1,
    explanation: "A put pays \\(K - S_T\\) when the underlying ends below the strike, and zero otherwise.",
    link: "put"
  },
  {
    id: 53,
    question: "What is the maximum loss for the buyer of an option?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["options", "risks"],
    choices: ["Unlimited", "The strike price", "The premium paid", "Twice the premium"],
    correct: 2,
    explanation: "An option buyer can at worst let the option expire worthless, losing only the premium paid.",
    link: "call"
  },
  {
    id: 54,
    question: "A call with strike 100 is trading while the underlying is at 120. The call is:",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["options", "key-terms"],
    choices: ["Out-of-the-money", "At-the-money", "In-the-money", "Knocked out"],
    correct: 2,
    explanation: "A call is in-the-money when the spot is above the strike: it has an intrinsic value of 20.",
    link: "call"
  },
  {
    id: 55,
    question: "An option's premium is made of:",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["options", "pricing"],
    choices: [
      "Intrinsic value + time value",
      "Strike + coupon",
      "Delta + gamma",
      "Notional + fees"
    ],
    correct: 0,
    explanation: "Premium = intrinsic value (what it pays if exercised now) + time value (the chance it pays more before expiry). Time value decays to zero at expiry.",
    link: "call"
  },
  {
    id: 56,
    question: "A European option can be exercised:",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["options", "key-terms"],
    choices: ["Any day until expiry", "Only at expiry", "On a set of specific dates", "Only if a barrier is touched"],
    correct: 1,
    explanation: "European = at expiry only. American = any time. Bermudan = on specific dates (common in callable bonds).",
    link: "call"
  },
  {
    id: 57,
    question: "Investors in a reverse convertible are economically:",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["options", "structuring"],
    choices: ["Long a call", "Long a put", "Short a put", "Short a call"],
    correct: 2,
    explanation: "Reverse convertible = bond + coupon − put. The coupon is funded by the put premium the investor implicitly sells, which is why they take the loss if the market falls.",
    link: "short-put"
  },
  {
    id: 58,
    question: "Which relationship is put-call parity (European options, no dividends)?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["options", "pricing"],
    choices: [
      "\\(C + P = S_0\\)",
      "\\(C - P = S_0 - K e^{-rT}\\)",
      "\\(C = P\\) when \\(K = S_0\\)",
      "\\(C - P = K - S_0\\)"
    ],
    correct: 1,
    explanation: "Long call + short put = long forward: \\(C - P = S_0 - K e^{-rT}\\). With positive rates, an ATM call is worth more than an ATM put.",
    link: "put"
  },

  // ---------- Pricing & Greeks ----------
  {
    id: 59,
    question: "What happens to the price of both calls and puts when implied volatility rises?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["options", "greeks", "pricing"],
    choices: ["Both fall", "Calls rise, puts fall", "Both rise", "No effect"],
    correct: 2,
    explanation: "Option holders benefit from large moves but their loss is capped at the premium, so more volatility makes both calls and puts more valuable (positive vega).",
    link: "call"
  },
  {
    id: 60,
    question: "What is the delta of an at-the-money call, approximately?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["options", "greeks"],
    choices: ["0", "0.5", "1", "−0.5"],
    correct: 1,
    explanation: "Delta \\(= e^{-qT}N(d_1)\\) is close to 0.5 at-the-money (slightly above with positive rates). Deep ITM calls approach 1, deep OTM approach 0.",
    link: "call"
  },
  {
    id: 61,
    question: "Which Greek measures the daily loss of value due to the passage of time?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["options", "greeks"],
    choices: ["Delta", "Gamma", "Vega", "Theta"],
    correct: 3,
    explanation: "Theta is the time decay. Option buyers usually have negative theta: they pay time decay in exchange for gamma.",
    link: "call"
  },
  {
    id: 62,
    question: "Where is the gamma of a vanilla option highest?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["options", "greeks"],
    choices: [
      "Deep in-the-money, long maturity",
      "At-the-money, close to expiry",
      "Deep out-of-the-money, long maturity",
      "It is constant"
    ],
    correct: 1,
    explanation: "Gamma (the change in delta) peaks at-the-money and gets very large near expiry, where delta switches quickly between 0 and 1.",
    link: "call"
  },
  {
    id: 63,
    question: "In Black-Scholes, \\(N(d_2)\\) for a call can be interpreted as:",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["options", "pricing"],
    choices: [
      "The delta of the call",
      "The risk-neutral probability that the call ends in-the-money",
      "The vega of the call",
      "The discount factor"
    ],
    correct: 1,
    explanation: "\\(N(d_2)\\) is the risk-neutral probability that \\(S_T > K\\). That is also why a digital call is worth \\(Q e^{-rT} N(d_2)\\).",
    link: "digital-call"
  },
  {
    id: 64,
    question: "What is volatility skew on equity indices?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["options", "pricing"],
    choices: [
      "Low-strike puts trade at higher implied volatility than high-strike calls",
      "All strikes have the same implied volatility",
      "Calls are always more expensive than puts",
      "Volatility is lower for long maturities"
    ],
    correct: 0,
    explanation: "Investors pay up for crash protection, so implied vol is higher for low strikes. Barrier puts sold in autocalls are struck low, where vol is high, which boosts coupons.",
    link: "risk-reversal"
  },
  {
    id: 65,
    question: "An investor who is short a put is:",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["options", "greeks"],
    choices: [
      "Long volatility and short delta",
      "Short volatility and long delta",
      "Long gamma",
      "Neutral to the market"
    ],
    correct: 1,
    explanation: "A short put gains when the market rises (long delta) and loses when volatility rises (short vega, short gamma).",
    link: "short-put"
  },

  // ---------- Strategies ----------
  {
    id: 66,
    question: "Which strategy profits from a large move in either direction?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["options", "strategies"],
    choices: ["Covered call", "Long straddle", "Bull call spread", "Short put"],
    correct: 1,
    explanation: "A long straddle (call + put at the same strike) pays off on big moves up or down. It loses both premiums if the market stays still.",
    link: "straddle"
  },
  {
    id: 67,
    question: "A collar is built with:",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["options", "strategies"],
    choices: [
      "Long stock + long put + short call",
      "Long call + long put",
      "Short stock + long call",
      "Long 2 calls + short 1 put"
    ],
    correct: 0,
    explanation: "The put protects the holding, and selling the call pays for it. The outcome is bounded between the two strikes.",
    link: "collar"
  },
  {
    id: 68,
    question: "Why buy a bull call spread instead of a single call?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["options", "strategies"],
    choices: [
      "It has unlimited upside",
      "It is cheaper, in exchange for capping the gain",
      "It has no risk",
      "It is long volatility"
    ],
    correct: 1,
    explanation: "Selling the higher-strike call reduces the cost. The gain is capped at the difference between the strikes minus the net premium.",
    link: "bull-call-spread"
  },
  {
    id: 69,
    question: "A covered call (long stock + short OTM call) has the same payoff profile as:",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["options", "strategies", "pricing"],
    choices: ["A long put", "A short put plus cash", "A long straddle", "A long call"],
    correct: 1,
    explanation: "By put-call parity, \\(S - C(K) = K e^{-rT} - P(K)\\): stock minus a call equals cash minus a put. This is the logic of reverse convertibles.",
    link: "covered-call"
  },
  {
    id: 70,
    question: "The price of a very narrow butterfly spread is related to:",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["options", "strategies", "pricing"],
    choices: [
      "The risk-neutral probability density of the underlying at that strike",
      "The dividend yield",
      "The issuer's credit spread",
      "The bond's duration"
    ],
    correct: 0,
    explanation: "\\(\\frac{\\partial^2 C}{\\partial K^2} = e^{-rT} f_{\\mathbb{Q}}(K)\\): a butterfly pays only near one level, so its price reveals the implied probability of ending there.",
    link: "butterfly"
  },

  // ---------- Exotics ----------
  {
    id: 71,
    question: "What is a down-and-in put?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["exotics", "barriers"],
    choices: [
      "A put that disappears if a lower barrier is touched",
      "A put that only becomes active if a lower barrier is touched",
      "A call that activates when the market falls",
      "A put with a fixed payout"
    ],
    correct: 1,
    explanation: "Knock-in: the put only exists if the underlying touches the barrier. It is the 'capital at risk below 60/70%' feature of autocalls.",
    link: "down-and-in-put"
  },
  {
    id: 72,
    question: "Why is a barrier option cheaper than the equivalent vanilla option?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["exotics", "barriers", "pricing"],
    choices: [
      "It has a longer maturity",
      "It may never be activated or may be cancelled, so it pays in fewer scenarios",
      "It is traded on an exchange",
      "It has no time value"
    ],
    correct: 1,
    explanation: "A barrier option pays in a subset of the vanilla's scenarios, so it is worth less. Knock-in + knock-out = vanilla.",
    link: "down-and-in-put"
  },
  {
    id: 73,
    question: "Which relationship always holds (same strike, barrier and maturity)?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["exotics", "barriers", "pricing"],
    choices: [
      "\\(P_{DI} = P_{DO}\\)",
      "\\(P_{DI} + P_{DO} = P_{\\text{vanilla}}\\)",
      "\\(P_{DI} - P_{DO} = C_{\\text{vanilla}}\\)",
      "\\(P_{DI} = 2 \\times P_{\\text{vanilla}}\\)"
    ],
    correct: 1,
    explanation: "In-out parity: in every path, exactly one of the knock-in and knock-out options is alive, so together they replicate the vanilla.",
    link: "down-and-out-put"
  },
  {
    id: 74,
    question: "Compared with a continuous barrier, a European (at-maturity) barrier is:",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["exotics", "barriers"],
    choices: [
      "Worse for an investor who is short the down-and-in put",
      "Better for an investor who is short the down-and-in put",
      "Identical",
      "Only used in rates products"
    ],
    correct: 1,
    explanation: "With a European barrier, only the final level matters. A temporary dip below the barrier does not activate the put, so the investor is less likely to lose capital.",
    link: "down-and-in-put"
  },
  {
    id: 75,
    question: "The conditional coupon of an autocall ('8% paid if the index is above 70%') is economically:",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["exotics", "digitals", "autocall"],
    choices: [
      "A vanilla call",
      "A strip of digital options",
      "A zero-coupon bond",
      "A variance swap"
    ],
    correct: 1,
    explanation: "Each coupon pays a fixed amount if a condition is met on an observation date: that is a digital (cash-or-nothing) option.",
    link: "digital-call"
  },
  {
    id: 76,
    question: "What is the payoff of a 'shark fin' (up-and-out call with rebate)?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["exotics", "barriers", "capital-protection"],
    choices: [
      "Participation in the rise up to a barrier; above it, a fixed rebate",
      "A fixed coupon in all scenarios",
      "Unlimited participation",
      "Participation in falls"
    ],
    correct: 0,
    explanation: "If the barrier is touched, the call is cancelled and a small rebate is paid, which gives a fin-shaped payoff.",
    link: "up-and-out-call"
  },
  {
    id: 77,
    question: "Why is an Asian option cheaper than a vanilla option?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["exotics", "pricing"],
    choices: [
      "The average price is less volatile than the final price",
      "It has a shorter maturity",
      "It is cash-settled",
      "It has a barrier"
    ],
    correct: 0,
    explanation: "Averaging smooths out moves, so the volatility of the average is lower (roughly \\(\\sigma/\\sqrt{3}\\) for continuous averaging).",
    link: "asian"
  },
  {
    id: 78,
    question: "Selling a worst-of put on 3 stocks instead of a put on 1 stock gives a higher coupon because:",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["exotics", "worst-of", "correlation"],
    choices: [
      "The basket is diversified",
      "The probability that at least one stock falls sharply is higher",
      "Worst-of products are capital protected",
      "Correlation is always 1"
    ],
    correct: 1,
    explanation: "The payoff depends on the single worst performer, so the risk of loss is higher, and so is the premium received.",
    link: "worst-of-put"
  },
  {
    id: 79,
    question: "An investor who sold a worst-of put benefits when correlation between the stocks:",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["exotics", "worst-of", "correlation"],
    choices: ["Falls", "Rises", "Is unchanged", "Correlation has no effect"],
    correct: 1,
    explanation: "Higher correlation means the stocks move together, so it is less likely that one collapses alone: the sold put loses value. The investor is long correlation.",
    link: "worst-of-put"
  },
  {
    id: 80,
    question: "What does a quanto feature do?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["exotics", "pricing"],
    choices: [
      "Pays a foreign underlying's performance in the investor's currency at a fixed FX rate",
      "Doubles the participation",
      "Adds a memory coupon",
      "Converts the bond into shares"
    ],
    correct: 0,
    explanation: "A EUR note on the S&P 500 is usually quanto: the performance is paid in EUR with no FX exposure. Its cost depends on the equity/FX correlation.",
    link: "quanto"
  },
  {
    id: 81,
    question: "A one-touch option pays if:",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["exotics", "digitals", "barriers"],
    choices: [
      "The underlying ends above the barrier",
      "The barrier is touched at any time during the life",
      "The barrier is never touched",
      "The underlying ends exactly at the strike"
    ],
    correct: 1,
    explanation: "One-touch: pays if the level is reached at any point. No-touch: pays if it is never reached.",
    link: "one-touch"
  },
  {
    id: 82,
    question: "A cliquet option is:",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["exotics", "path-dependency"],
    choices: [
      "A series of forward-start options whose periodic returns are locked in, often with local caps and floors",
      "An option on the maximum level",
      "An option on a credit index",
      "A digital option on rates"
    ],
    correct: 0,
    explanation: "Each period's performance is computed from the last reset, capped and floored, then added up. Cliquets are sensitive to forward volatility.",
    link: "cliquet"
  },
  {
    id: 83,
    question: "A long variance swap pays at maturity:",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["exotics", "greeks"],
    choices: [
      "\\(N_{\\text{var}}(\\sigma_R^2 - K_{\\text{var}}^2)\\)",
      "\\(\\max(S_T - K, 0)\\)",
      "The average price minus the strike",
      "A fixed coupon"
    ],
    correct: 0,
    explanation: "It exchanges realised variance for a fixed strike, a pure volatility bet without delta. Being convex, it pays heavily in volatility spikes.",
    link: "variance-swap"
  },

  // ---------- Bonds ----------
  {
    id: 84,
    question: "When market interest rates rise, the price of an existing fixed-rate bond:",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["bonds", "rates"],
    choices: ["Rises", "Falls", "Stays at par", "Doubles"],
    correct: 1,
    explanation: "The coupon is fixed, so the price must fall until the bond's yield matches the new market rates.",
    link: "fixed-rate-bond"
  },
  {
    id: 85,
    question: "A bond whose coupon is higher than its yield trades:",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["bonds", "pricing"],
    choices: ["Below par (discount)", "At par", "Above par (premium)", "At zero"],
    correct: 2,
    explanation: "Coupon > yield → premium; coupon = yield → par; coupon < yield → discount.",
    link: "fixed-rate-bond"
  },
  {
    id: 86,
    question: "The price of a bond is:",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["bonds", "pricing"],
    choices: [
      "The sum of its coupons",
      "The present value of its future cash flows, discounted at the yield",
      "Always equal to 100",
      "The coupon divided by the maturity"
    ],
    correct: 1,
    explanation: "\\(P = \\sum_k \\frac{CF_k}{(1+y)^{t_k}}\\): each coupon and the principal are discounted at the market yield.",
    link: "fixed-rate-bond"
  },
  {
    id: 87,
    question: "A zero-coupon bond with 5 years to maturity has a Macaulay duration of:",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["bonds", "duration"],
    choices: ["0 years", "2.5 years", "5 years", "It depends on the coupon"],
    correct: 2,
    explanation: "All the cash arrives at maturity, so the weighted average time of the cash flows equals the maturity.",
    link: "zero-coupon-bond"
  },
  {
    id: 88,
    question: "A bond has a modified duration of 7. If yields rise by 1%, its price changes by approximately:",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["bonds", "duration", "calculations"],
    choices: ["+7%", "−7%", "−1%", "−0.7%"],
    correct: 1,
    explanation: "\\(\\frac{\\Delta P}{P} \\approx -D_{\\text{Mod}} \\, \\Delta y = -7 \\times 1\\% = -7\\%\\) (convexity makes the real loss slightly smaller).",
    link: "fixed-rate-bond"
  },
  {
    id: 89,
    question: "Which bond is the most sensitive to interest rates?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["bonds", "duration"],
    choices: [
      "2-year, 5% coupon",
      "10-year, 5% coupon",
      "10-year zero-coupon",
      "10-year floating-rate note"
    ],
    correct: 2,
    explanation: "Longer maturity and lower coupon both increase duration. The 10-year zero has duration 10; the FRN has duration close to the next reset.",
    link: "zero-coupon-bond"
  },
  {
    id: 90,
    question: "Why does a floating-rate note (FRN) price stay close to par?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["bonds", "rates"],
    choices: [
      "Its coupon resets to the market rate each period",
      "It has no credit risk",
      "It is guaranteed by the central bank",
      "It has no maturity"
    ],
    correct: 0,
    explanation: "Coupons follow the reference rate (Euribor, €STR, SOFR) plus a margin, so the bond keeps paying the going rate. Remaining risk is mostly credit spread.",
    link: "frn"
  },
  {
    id: 91,
    question: "The investor in a callable bond is:",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["bonds", "callable"],
    choices: [
      "Long a call on the bond",
      "Short a call on the bond, and earns a higher yield for it",
      "Long a put on the bond",
      "Protected against falling rates"
    ],
    correct: 1,
    explanation: "\\(P_{\\text{callable}} = P_{\\text{straight}} - V_{\\text{call}}\\). The issuer calls when rates fall, which caps price gains (negative convexity).",
    link: "callable-bond"
  },
  {
    id: 92,
    question: "For a callable bond, the conservative yield measure is:",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["bonds", "callable"],
    choices: ["Current yield", "Yield to maturity", "Yield to worst", "Coupon rate"],
    correct: 2,
    explanation: "Yield to worst is the lowest of the yield to maturity and the yields to each call date.",
    link: "callable-bond"
  },
  {
    id: 93,
    question: "A convertible bond can be decomposed into:",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["bonds", "options"],
    choices: [
      "A bond + a call option on the issuer's shares",
      "A bond + a short put",
      "A zero-coupon + a CDS",
      "Two floating-rate notes"
    ],
    correct: 0,
    explanation: "The bond floor protects the downside (credit permitting), while the conversion right is a call on the shares.",
    link: "convertible-bond"
  },
  {
    id: 94,
    question: "Which ratings are investment grade?",
    type: "multiple-choice",
    difficulty: "beginner",
    tags: ["bonds", "credit"],
    choices: ["BB+ and above", "BBB− and above", "A− and above", "Only AAA"],
    correct: 1,
    explanation: "Investment grade goes from AAA to BBB− (S&P/Fitch) or Baa3 (Moody's). Below that is high yield.",
    link: "corporate-bond"
  },
  {
    id: 95,
    question: "With a CDS spread of 1.2% and recovery of 40%, the approximate annual default intensity is:",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["bonds", "credit", "calculations"],
    choices: ["0.48%", "1.2%", "2%", "3%"],
    correct: 2,
    explanation: "Credit triangle: \\(\\lambda \\approx \\frac{s}{1-R} = \\frac{1.2\\%}{0.6} = 2\\%\\) per year.",
    link: "credit-linked-note"
  },
  {
    id: 96,
    question: "Why does a capital-protected note offer more participation when interest rates are high?",
    type: "multiple-choice",
    difficulty: "intermediate",
    tags: ["bonds", "capital-protection", "structuring"],
    choices: [
      "The zero-coupon bond is cheaper, leaving a bigger budget for options",
      "Options are cheaper when rates are high",
      "The issuer takes less margin",
      "Volatility is always lower"
    ],
    correct: 0,
    explanation: "Budget \\(= 100 - \\frac{100}{(1+y)^T} - \\text{fees}\\). Higher \\(y\\) makes the zero-coupon cheaper, so more is left to buy calls.",
    link: "zero-coupon-bond"
  },
  {
    id: 97,
    question: "What is the main risk of an AT1 contingent convertible (CoCo)?",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["bonds", "credit", "risks"],
    choices: [
      "Write-down or conversion into equity if the bank's capital ratio falls below a trigger",
      "Inflation indexation",
      "Daily coupon accrual",
      "It is repaid too early"
    ],
    correct: 0,
    explanation: "AT1 investors absorb losses before senior creditors: write-down or conversion at the trigger, discretionary coupons, and extension risk.",
    link: "coco-at1"
  },
  {
    id: 98,
    question: "Breakeven inflation is:",
    type: "multiple-choice",
    difficulty: "advanced",
    tags: ["bonds", "rates"],
    choices: [
      "The inflation rate at which nominal and inflation-linked bonds give the same return",
      "The central bank's inflation target",
      "The coupon of an inflation-linked bond",
      "Past year's inflation"
    ],
    correct: 0,
    explanation: "From Fisher: \\((1 + y_{\\text{nom}}) = (1 + y_{\\text{real}})(1 + \\pi_{BE})\\). If inflation turns out above breakeven, the linker outperforms.",
    link: "inflation-linked"
  }
];

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = QUIZ_QUESTIONS;
}
