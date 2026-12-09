// Structured Products Data Model
const PRODUCTS = [
  {
    id: "orion",
    name: "Orion",
    asset_class: "EQD",
  
    short_pitch:
      "100% capital-protected way to monetize Stock Volatility with uncapped absolute performance upside.",
  
    suitable_for: [
      "Defensive investors",
      "Volatility-driven strategies",
      "Equity exposure with full capital protection"
    ],
  
    complexity: 3,
    capital_protected: true,
    coupon_type: "absolute performance",
    payoff_family: "orion",
  
    key_terms: {
      maturity: "2 months to 6 years",
      coupon: "Absolute performance at maturity",
      barrier: "70% down / 130% up (individual)",
      underlying: "International pharmaceutical equity basket",
      feature: "Absolute performance with rebate"
    },
  
    payoff_mechanics: [
      "Each underlying is observed individually at maturity",
      "If the stock has never breached its individual barrier during the life of the product: Performance equals the absolute value of (Final / Initial − 1)",
      "If the individual barrier has been breached: Performance is replaced by a fixed rebate (6.50%)",
      "Orion basket performance is the average of individual performances",
      "At maturity, investor receives 100% of capital plus max(Orion basket performance, 0)"
    ],
  
    scenarios: {
      bull: {
        underlying: "A : +20%; B : +35%; C : +10%",
        return: "+21.67%",
        description: "Strong individual moves captured through absolute performance"
      },
      base: {
        underlying: "±10%",
        return: "+10%",
        description: "Dispersion and volatility generate positive absolute returns"
      },
      bear: {
        underlying: "-30%",
        return: "+6.50%",
        description: "Capital fully protected despite negative equity performance"
      }
    },
  
    risks: [
      "No interim coupons",
      "Barrier breach replaces upside with fixed rebate",
      "Issuer credit risk",
      "Performance depends on realized volatility, not direction"
    ],
  
    faq: [
      {
        q: "What does absolute performance mean?",
        a: "The payoff depends on the magnitude of price moves, regardless of whether they are up or down."
      },
      {
        q: "Is capital guaranteed?",
        a: "Yes, 100% of the initial capital is repaid at maturity."
      }
    ],
  
    client_explanation:
      "This product allows you to benefit from price movements in major stocks without taking downside risk. Even if markets fall, your capital is protected at maturity.",
  
    sales_explanation:
      "Classic absolute ORION structure. Long realized volatility, dispersion play across pharma names, with capital protection via zero-coupon bond and downside barriers.",
  
    sales_talking_points: [
      "100% capital protection",
      "Uncapped absolute upside",
      "Pure volatility and dispersion play",
      "Ideal in uncertain or range-bound markets"
    ]
  },
  {
    id: "autocall_magnet",
    name: "Autocall Magnet",
    asset_class: "EQD",
  
    short_pitch:
      "Autocall designed to boost early redemption probability through a dynamic magnet barrier.",
  
    suitable_for: [
      "Yield-seeking investors",
      "Range-bound or moderately volatile equity views",
      "Investors targeting high early autocall probability"
    ],
  
    complexity: 4,
    capital_protected: false,
    coupon_type: "fixed",
    payoff_family: "autocall",
  
    key_terms: {
      maturity: "2 months to 6 years",
      coupon: "12% p.a.",
      barrier: "Dynamic autocall barrier with floor",
      feature: "Autocall magnet effect"
    },
  
    payoff_mechanics: [
      "Fixed coupon paid independently of underlying performance",
      "Initial autocall barrier set at 100% of initial level",
      "If all underlyings are above the current autocall barrier, the product is redeemed early at 100%",
      "If at least one underlying is below the autocall barrier, the next autocall barrier is reset",
      "The new autocall barrier equals the level of the worst-performing underlying (magnet effect)",
      "The autocall barrier is floored at 75% of the initial level",
      "At maturity, if all underlyings are above the low strike barrier, investor receives 100%",
      "If at least one underlying is below the low strike barrier, investor receives the final level of the worst-performing underlying"
    ],
  
    scenarios: {
      bull: {
        underlying: "Worst-of +10%",
        return: "Early redemption + coupons",
        description: "Strong performance triggers early recall"
      },
      base: {
        underlying: "Worst-of -10%",
        return: "Coupons paid, barrier adapts",
        description: "Barrier adapts downward, increasing next recall chances"
      },
      bear: {
        underlying: "-45%",
        return: "-45%",
        description: "Low strike breached, capital loss applies"
      }
    },
  
    risks: [
      "Capital loss if low strike barrier is breached",
      "Worst-of exposure at maturity",
      "Issuer credit risk",
      "Sector concentration risk (EV sector)"
    ],
  
    faq: [
      {
        q: "What is the magnet effect?",
        a: "The autocall barrier moves down to follow the worst-performing underlying, increasing the probability of early redemption."
      },
      {
        q: "Are coupons conditional?",
        a: "No, coupons are fixed and paid regardless of performance."
      },
      {
        q: "What happens at maturity (bearish scenario)?",
        a: "If the worst-performing underlying is below the low strike barrier, capital loss applies proportional to its final level."
      }
    ],
  
    client_explanation:
      "This product pays a high fixed income while dynamically increasing the chance of early redemption, even in volatile markets.",
  
    sales_explanation:
      "Autocall Magnet introduces a dynamic recall barrier reset to the worst-of, materially increasing recall probability and smoothing MTM compared to vanilla autocalls.",
  
    sales_talking_points: [
      "High fixed quarterly income",
      "Magnet feature boosts autocall probability",
      "Short maturity",
      "Improved MTM robustness"
    ]
  },
  {
    id: "enhanced_autocall_guaranteed",
    name: "Enhanced Autocall",
    asset_class: "EQD",
  
    short_pitch:
      "High guaranteed income on a basket of shares with enhanced downside protection and higher autocall probability.",
  
    suitable_for: [
      "Yield-seeking investors",
      "Defensive equity strategies",
      "Short-term investment horizon"
    ],
  
    complexity: 4,
    capital_protected: false,
    coupon_type: "guaranteed",
    payoff_family: "autocall",
  
    key_terms: {
      maturity: "2 months to 6 years",
      coupon: "14% p.a. guaranteed, paid quarterly",
      barrier: "60% on Sub-Basket at maturity",
      underlying: "Magnificent 8 equity basket",
      feature: "Enhanced capital protection via sub-basket"
    },
  
    payoff_mechanics: [
      "Quarterly guaranteed coupon payments regardless of market performance",
      "Autocall observation based on the Full Basket performance",
      "If Full Basket performance is positive at a quarterly observation, product is autocalled at 100%",
      "At maturity, a final guaranteed coupon is paid",
      "If Full Basket performance is positive, investor receives 100% of capital",
      "If Full Basket performance is negative: If Sub-Basket (eg. 3 worst stocks) performance is above -40%, investor receives 100%, otherwise, investor receives the Sub-Basket final level."
    ],
  
    scenarios: {
      bull: {
        underlying: "Basket = +10%",
        return: "Capital + coupons",
        description: "Early autocall triggered with full guaranteed coupons"
      },
      base: {
        underlying: "Basket = -10%, but Sub-Basket > -40%",
        return: "Capital + coupons",
        description: "No autocall but enhanced protection applies at maturity"
      },
      bear: {
        underlying: "Basket = -10%, but Sub-Basket = -45%",
        return: "-45%",
        description: "Severe drawdown breaches sub-basket barrier, capital loss applies"
      }
    },
  
    risks: [
      "Capital loss if Sub-Basket falls below 60%",
      "Autocall shortens investment duration",
      "Issuer credit risk",
      "Diversification risk depending on basket composition"
    ],
  
    faq: [
      {
        q: "Are coupons really guaranteed?",
        a: "Yes, coupons are paid quarterly regardless of basket performance."
      },
      {
        q: "How is capital protected?",
        a: "Capital is protected unless the Sub-Basket breaches the 60% barrier at maturity."
      }
    ],
  
    client_explanation:
      "You receive a high guaranteed income while benefiting from an enhanced protection mechanism based on a diversified tech basket.",
  
    sales_explanation:
      "Basket-based autocall with guaranteed carry and enhanced protection via sub-basket logic. Observation on basket improves autocall probability and MTM stability.",
  
    sales_talking_points: [
      "14% p.a. guaranteed coupons",
      "Higher autocall probability versus worst-of",
      "Enhanced downside protection",
      "Strong MTM robustness"
    ]
  },
  {
    id: "darwin",
    name: "Phoenix Darwin Memory",
    asset_class: "EQD",
  
    short_pitch:
      "Earn regular income with early redemption potential in stable or mildly bearish markets.",
  
    suitable_for: [
      "Sophisticated investors",
      "Yield-seeking profiles",
      "Sideways to mildly bearish market outlook"
    ],
  
    complexity: 4,
    capital_protected: false,
    coupon_type: "fixed with memory",
    payoff_family: "autocall",
  
    key_terms: {
      maturity: "2 years",
      coupon: "Fixed quarterly coupon with memory",
      barrier: "70% capital & coupon barrier",
      underlying: "Worst-of equity basket or index",
      feature: "Memory coupon"
    },
  
    payoff_mechanics: [
      "Quarterly observation of the worst-performing underlying",
      "If worst-of ≥ 70% of initial level, coupon is paid",
      "Missed coupons accumulate and are paid later if condition is met (memory feature)",
      "Early redemption possible on scheduled autocall dates",
      "On the first recall dates, early redemption is triggered based on Worst-of performance",
      "Afterwards, its based on the Basket performance, and lastly on the Best-of performance",
      "At autocall, investor receives 100% of initial capital plus memory coupons (where Worst-of below 70%)",
      "If not autocalled, payoff is determined at maturity based on worst-of performance"
    ],
  
    scenarios: {
      bull: {
        underlying: "Worst-of +5% to +10% within first year",
        return: "Capital + 2 quarterly coupons",
        description: "Worst-performing underlying quickly recovers above the autocall level, triggering early redemption with all accrued memory coupons paid"
      },
      base: {
        underlying: "Last observation before maturity, Best-of 0% and 10%",
        return: "Capital + full coupon stream",
        description: "Autocall Darwin condition (Best-of ≥ 100%) is met at each observation or later via memory feature."
      },
      bear: {
        underlying: "Worst-of -40% at maturity",
        return: "-40%",
        description: "No autocall occurs and the worst-performing underlying finishes below the protection barrier."
      }
    },    
  
    risks: [
      "Capital loss if worst-performing underlying falls below 70%",
      "Worst-of mechanism amplifies downside risk",
      "Issuer credit risk",
      "No dividend participation",
      "Path dependency"
    ],
  
    faq: [
      {
        q: "How does the memory coupon work?",
        a: "If a coupon is missed because the barrier is breached, it accumulates and is paid later once the condition is met."
      },
      {
        q: "When can the product be redeemed early?",
        a: "Early redemption occurs on scheduled autocall dates if the relevant basket condition is satisfied (Evolution from Worst-of to Best-of)."
      }
    ],
  
    client_explanation:
      "You earn regular income as long as markets do not fall sharply. If conditions are met, the product may end early with your capital and coupons. In a strong downturn, you may lose part of your investment.",
  
    sales_explanation:
      "Classic Worst-of Phoenix Autocall with memory. High carry funded by short downside exposure below 70%. Attractive in low-volatility, range-bound markets.",
  
    sales_talking_points: [
      "High visibility quarterly income",
      "Memory feature reduces risk of missed coupons",
      "Early redemption potential",
      "Efficient yield enhancement strategy"
    ]
  },
  {
    id: "phoenix_autocall",
    name: "Phoenix Autocall",
    asset_class: "EQD",
  
    short_pitch:
      "Classic yield-enhancement autocall offering conditional coupons with early redemption potential in stable markets.",
  
    suitable_for: [
      "Yield-oriented investors",
      "Sideways or mildly bearish market views",
      "Investors seeking periodic income"
    ],
  
    complexity: 3,
    capital_protected: false,
    coupon_type: "conditional",
    payoff_family: "autocall",
  
    key_terms: {
      maturity: "2 months to 6 years",
      coupon: "Conditional periodic coupon",
      barrier: "Coupon barrier & capital barrier",
      underlying: "Single asset or basket (equity, index, commodity)",
      feature: "Early redemption (recall)"
    },
  
    payoff_mechanics: [
      "On each observation date, coupon is paid if underlying is above the coupon barrier",
      "If the underlying is below the coupon barrier, no coupon is paid for that period",
      "On recall dates, if the underlying is above the recall threshold, the product is redeemed early",
      "At early redemption, investor receives 100% of the notional plus the recall coupon",
      "If not redeemed early, payoff is determined at maturity",
      "At maturity, if the underlying is above the capital barrier, investor receives 100% of the notional",
      "If the underlying is below the capital barrier, capital loss applies proportional to final performance"
    ],
  
    scenarios: {
      bull: {
        underlying: "+10%",
        return: "Early redemption with coupons",
        description: "Stable or positive market triggers recall"
      },
      base: {
        underlying: "-5%",
        return: "Coupons paid, redeemed at maturity",
        description: "Underlying remains above coupon and capital barriers"
      },
      bear: {
        underlying: "-40%",
        return: "-40%",
        description: "Capital barrier breached, investor bears downside"
      }
    },
  
    risks: [
      "Capital loss if capital barrier is breached",
      "Coupons are conditional",
      "No participation in underlying upside",
      "Issuer credit risk"
    ],
  
    faq: [
      {
        q: "When are coupons paid?",
        a: "Coupons are paid on observation dates if the underlying is above the coupon barrier, not necessarily until maturity."
      },
      {
        q: "Can the product end early?",
        a: "Yes, the product may be redeemed early if the recall condition is met."
      }
    ],
  
    client_explanation:
      "This product is designed to generate regular income in stable markets, with the possibility of early redemption if conditions are met.",
  
    sales_explanation:
      "Vanilla Phoenix autocall: short volatility, long carry, downside risk below capital barrier. Efficient yield enhancement in range-bound markets.",
  
    sales_talking_points: [
      "Attractive conditional income",
      "Early redemption potential",
      "Flexible underlyings",
      "Well-known and widely used structure"
    ]
  },
  {
    id: "phoenix_double",
    name: "Phoenix Double",
    asset_class: "EQD",
  
    short_pitch:
      "Enhanced income autocall offering double coupons when markets perform, with early redemption potential.",
  
    suitable_for: [
      "Yield-seeking investors",
      "Stable to moderately bullish market views",
      "Investors comfortable with conditional income"
    ],
  
    complexity: 4,
    capital_protected: false,
    coupon_type: "conditional (double)",
    payoff_family: "autocall",
  
    key_terms: {
      maturity: "2 to 6 years",
      coupon: "Conditional coupon, doubled above recall threshold",
      barrier: "Coupon barrier & capital barrier",
      feature: "Double coupon feature"
    },
  
    payoff_mechanics: [
      "On each observation date, coupon is paid depending on the underlying level",
      "If the underlying is above the recall threshold, investor receives twice the conditional coupon",
      "If the underlying is between the recall threshold and the coupon barrier, investor receives the conditional coupon",
      "If the underlying is below the coupon barrier, no coupon is paid",
      "On recall dates, if the underlying is above the recall threshold, the product is redeemed early",
      "At early redemption, investor receives 100% of notional plus two times the conditional coupon",
      "If not redeemed early, payoff is determined at maturity",
      "At maturity, if the underlying is above the capital barrier, investor receives 100% of notional",
      "If the underlying is below the capital barrier, capital loss applies proportional to final performance"
    ],
  
    scenarios: {
      bull: {
        underlying: "+15%",
        return: "Early redemption with double coupons",
        description: "Strong performance triggers doubled coupons and early recall"
      },
      base: {
        underlying: "+2%",
        return: "Coupons paid",
        description: "Underlying remains between coupon and recall levels"
      },
      bear: {
        underlying: "-40%",
        return: "-40%",
        description: "Capital barrier breached at maturity"
      }
    },
  
    risks: [
      "Capital loss if capital barrier is breached",
      "Coupons are conditional",
      "No participation in underlying upside beyond coupons",
      "Issuer credit risk"
    ],
  
    faq: [
      {
        q: "When do coupons double?",
        a: "Coupons are doubled when the underlying is above the recall threshold on an observation date."
      },
      {
        q: "Can the product end early?",
        a: "Yes, the product is autocalled if the recall condition is met."
      }
    ],
  
    client_explanation:
      "This product enhances income potential by doubling coupons when markets perform well, while still offering regular income in stable conditions.",
  },
  {
    id: "phoenix_combo",
    name: "Phoenix Combo",
    asset_class: "EQD",
  
    short_pitch:
      "Yield-enhancement autocall combining worst-of protection with accelerated recall coupons.",
  
    suitable_for: [
      "Yield-oriented investors",
      "Stable to moderately bearish market views",
      "Investors comfortable with worst-of exposure"
    ],
  
    complexity: 4,
    capital_protected: false,
    coupon_type: "conditional",
    payoff_family: "autocall",
  
    key_terms: {
      maturity: "2 to 6 years",
      coupon: "Conditional coupon with recall acceleration",
      barrier: "Coupon barrier, recall threshold, capital barrier",
      feature: "Recall coupon accumulation"
    },
  
    payoff_mechanics: [
      "On each observation date, the worst-performing underlying is observed",
      "If the worst-performing underlying is above the recall threshold: Investor receives the recall coupon multiplied by the number of elapsed years and Product may be redeemed early",
      "If the worst-performing underlying is between the coupon barrier and the recall threshold: Investor receives the conditional coupon",
      "If the worst-performing underlying is below the coupon barrier: No coupon is paid",
      "At early redemption, investor receives 100% of notional plus the accumulated recall coupon",
      "At maturity, if the worst-performing underlying is above the capital barrier, investor receives 100% of notional",
      "If the worst-performing underlying is below the capital barrier, capital loss applies proportional to final performance"
    ],
  
    scenarios: {
      bull: {
        underlying: "+12%",
        return: "Early redemption with accelerated coupons",
        description: "Strong basket performance triggers recall and accumulated payout"
      },
      base: {
        underlying: "-5%",
        return: "Coupons paid",
        description: "Worst-of remains between coupon and recall thresholds"
      },
      bear: {
        underlying: "-45%",
        return: "-45%",
        description: "Capital barrier breached, investor bears downside"
      }
    },
  
    risks: [
      "Worst-of exposure increases downside risk",
      "Coupons are conditional",
      "Capital loss if capital barrier is breached",
      "Issuer credit risk"
    ],
  
    faq: [
      {
        q: "How does the recall coupon work?",
        a: "If the recall condition is met, the coupon paid is multiplied by the number of elapsed years."
      },
      {
        q: "What happens if the product is not recalled?",
        a: "The product continues until maturity, where capital protection depends on the capital barrier."
      },
      {
        q: "What is the difference between the recall coupon and conditional coupon?",
        a: "The recall coupon is paid when the worst-performing underlying is above the recall threshold and is multiplied by elapsed years, while the conditional coupon is paid when it is between the coupon barrier and recall threshold on every observation date."
      }
    ],
  
    client_explanation:
      "This product offers enhanced income potential through accelerated coupons, while maintaining downside protection unless markets fall significantly.",
  
    
    sales_explanation:"",
    sales_talking_points: [
      "Enhanced income through recall coupon accumulation",
      "Worst-of exposure for diversified risk",
      "Early redemption potential",
      "Attractive in range-bound markets"
    ]
  },
  {
    id: "athena",
    name: "Athena/Apollon",
    asset_class: "EQD",
    short_pitch: "Classic autocall with clean structure and competitive terms",
    suitable_for: ["Mainstream investors", "Those wanting simplicity", "Medium-term horizon"],
    complexity: 2,
    capital_protected: false,
    coupon_type: "conditional",
    payoff_family: "autocall",
    key_terms: {
      maturity: "2 months to 6 years",
      coupon: "6-10% p.a.",
      autocall_barrier: "100%",
      protection_barrier: "60-70%",
      observation: "Annual or Semi-annual"
    },
    payoff_mechanics: [
      "Annual / Quarterly observation for autocall",
      "If underlying >= 100%, product calls with accumulated coupon",
      "If not called, continues to maturity",
      "At maturity: capital if above barrier, else loss"
    ],
    scenarios: {
      bull: { underlying: "+10%", return: "+8% (Y1 call)", description: "Early autocall with first coupon" },
      base: { underlying: "-5%", return: "+24% (Y3 call)", description: "Called in Y3 above 100%" },
      bear: { underlying: "-40%", return: "-40%", description: "Barrier breached, loss" }
    },
    risks: ["Capital at risk", "Timing uncertainty", "Opportunity cost if called early", "Issuer risk"],
    faq: [
      { q: "What is the difference vs Phoenix?", a: "Athena typically has memory feature, and pays at maturity." },
      { q: "Why choose Athena over Phoenix?", a: "Cleaner structure, potentially better terms due to lower structuring costs." }
    ],
    client_explanation: "Athena is a straightforward autocall. If markets are up on the anniversary, you get your money back plus a coupon. If not, you wait another year. Your capital is protected unless markets fall significantly.",
    sales_explanation: "Clean autocall structure. Annual digital + DIP. Less path-dependent than frequent observation products. Greeks: Concentrated Gamma around annual dates, simpler to risk manage.",
    sales_talking_points: ["Industry standard structure", "Easy to explain to clients", "Competitive pricing due to liquidity"]
  },
  {
    id: "athena_apollon_oxygen",
    name: "Athena / Apollon Oxygen",
    asset_class: "EQD",
  
    short_pitch:
      "Autocall income strategy combining recall coupons with enhanced capital protection.",
  
    suitable_for: [
      "Yield-oriented investors",
      "Stable to moderately bullish market views",
      "Investors seeking early redemption potential"
    ],
  
    complexity: 4,
    capital_protected: false,
    coupon_type: "conditional",
    payoff_family: "autocall",
  
    key_terms: {
      maturity: "2 to 6 years",
      coupon: "Conditional coupon at maturity",
      barrier: "Coupon barrier, recall threshold, capital barrier",
      underlying: "Single asset or basket",
      feature: "Recall coupon accumulation (Oxygen)"
    },
  
    payoff_mechanics: [
      "On each observation date, the underlying level is checked against the recall threshold",
      "If the underlying is above the recall threshold, the product is redeemed early",
      "At early redemption, investor receives 100% of notional plus the recall coupon",
      "If not redeemed early, payoff is determined at maturity",
      "At maturity, if the underlying is above the coupon barrier, the conditional coupon is paid",
      "If the underlying is below the coupon barrier, no coupon is paid",
      "At maturity, if the underlying is above the recall threshold, investor receives 100% of notional plus the recall coupon",
      "If the underlying is between the recall threshold and the capital barrier, investor receives 100% of notional",
      "If the underlying is below the capital barrier, capital loss applies proportional to final performance"
    ],
  
    scenarios: {
      bull: {
        underlying: "+10%",
        return: "Early redemption + recall coupon",
        description: "Underlying reaches recall level, triggering early exit"
      },
      base: {
        underlying: "0%",
        return: "Capital returned",
        description: "No recall but capital protected above barrier"
      },
      bear: {
        underlying: "-40%",
        return: "-40%",
        description: "Capital barrier breached, investor bears downside"
      }
    },
  
    risks: [
      "Capital loss if capital barrier is breached",
      "Coupon is conditional",
      "No participation in underlying upside",
      "Issuer credit risk"
    ],
  
    faq: [
      {
        q: "What is the Oxygen feature?",
        a: "The recall coupon increases with time and is paid upon early redemption or at maturity if conditions are met."
      },
      {
        q: "Is capital guaranteed?",
        a: "Capital is protected only if the underlying remains above the capital barrier."
      }
    ],
  
    client_explanation:
      "This product offers income potential through recall coupons while preserving capital in stable market scenarios.",
  
    sales_explanation:
      "Athena/Apollon Oxygen is a recall-driven autocall where coupons are back-loaded and paid upon recall or maturity, improving MTM stability.",
  
    sales_talking_points: [
      "Recall coupon accumulation",
      "Higher autocall probability",
      "Capital protection above barrier",
      "Well-suited for stable markets"
    ]
  },
  {
    id: "athena-daily",
    name: "Athena Daily",
    asset_class: "EQD",
    short_pitch: "Daily observation autocall for maximum early redemption opportunities",
    suitable_for: ["Those wanting frequent liquidity events", "Short-term focus", "Active market views"],
    complexity: 3,
    capital_protected: false,
    coupon_type: "conditional",
    payoff_family: "autocall",
    key_terms: {
      maturity: "2 months to 6 years",
      coupon: "5-8% p.a. (accruing daily)",
      autocall_barrier: "100%",
      protection_barrier: "60-70%",
      observation: "Daily"
    },
    payoff_mechanics: [
      "Autocall checked every trading day",
      "Coupon accrues daily while product is live",
      "Immediate call on first day underlying >= 100%",
      "High probability of early call in range-bound markets"
    ],
    scenarios: {
      bull: {
        underlying: "+3% in first 10 observation days",
        return: "+0.15% to +0.25%",
        description: "Very fast autocall."
      },
      base: {
        underlying: "-12% then gradual recovery above 100% after 4–6 months",
        return: "+2% to +4%",
        description: "No early call initially, coupons accrue daily and product autocalled once the underlying recovers to 100%."
      },
      bear: {
        underlying: "-45% at maturity",
        return: "-45%",
        description: "Autocall never triggered; protection barrier breached at maturity."
      }
    },    
    risks: ["Very short potential duration", "Reinvestment risk", "Lower total return if called early", "Path dependency"],
    faq: [
      { q: "How quickly might it call?", a: "Could call on any day the underlying closes at or above 100%, even day one in theory." },
      { q: "Is daily observation better?", a: "More chances to call early, but potentially lower total coupon if called very quickly." }
    ],
    client_explanation: "Athena Daily checks every single day for early redemption. This maximizes your chances of getting called early in recovering or rising markets.",
    sales_explanation: "Daily observation = continuous monitoring. Higher Gamma but spread over more dates. Time value erodes faster. Greeks: Smoothed Delta and Gamma vs discrete observation, path integral pricing.",
    sales_talking_points: ["Highest probability of early call", "Appeals to clients wanting quick turnaround", "Good for range-bound expectations"]
  },
  {
    id: "daily-accrual",
    name: "Daily Accrual",
    asset_class: "EQD",
    short_pitch: "Earn daily coupon for each day underlying stays above barrier",
    suitable_for: ["Income-focused investors", "Range-bound market views", "Those comfortable with path dependency"],
    complexity: 3,
    capital_protected: false,
    coupon_type: "accrual",
    payoff_family: "accrual",
    key_terms: {
      maturity: "1-2 years",
      coupon: "8-12% p.a. (max)",
      accrual_barrier: "70-80%",
      observation: "Daily",
      protection_barrier: "60-70%"
    },
    payoff_mechanics: [
      "Each day, check if underlying >= accrual barrier",
      "If yes, that day's coupon portion accrues",
      "Total coupon = (days above barrier / total days) × annual coupon",
      "At maturity: receive accrued coupon + capital (if above protection barrier)"
    ],
    scenarios: {
      bull: { underlying: "Always +5%", return: "+10% (full coupon)", description: "100% of days above barrier" },
      base: { underlying: "50% days above", return: "+5%", description: "Half coupon accrued" },
      bear: { underlying: "-40%", return: "-40% + partial coupon", description: "Barrier breach, plus whatever accrued" }
    },
    risks: ["Path dependent - every day matters", "Coupon not guaranteed", "Capital at risk", "High monitoring complexity"],
    faq: [
      { q: "What if underlying dips below barrier briefly?", a: "Each day below barrier means losing that day's coupon accrual." },
      { q: "Can I lose all the coupon?", a: "Yes, if underlying is below barrier every single day." },
      { q: "Can we use two barriers from this product?", a: "Yes, it's a range accrual, and can be customized based on client needs." }
    ],
    client_explanation: "Daily Accrual pays you for each day markets behave. The more days the underlying stays above the barrier, the more coupon you earn.",
    sales_explanation: "Structure is a series of daily digital options. Requires Monte Carlo pricing. Greeks: Path-dependent, Vega exposure to realized vol. Corridor behavior with soft digital around barrier.",
    sales_talking_points: ["Clients like the 'fairness' of daily counting", "Transparent accrual mechanism", "Good for low volatility views"]
  },
  {
    id: "bonus_certificate",
    name: "Bonus Certificate",
    asset_class: "EQD",
  
    short_pitch:
      "Bullish participation strategy offering a guaranteed bonus if the underlying avoids a knock-in event.",
  
    suitable_for: [
      "Bullish investors",
      "Investors seeking conditional downside protection",
      "Clients looking for enhanced participation with a safety buffer"
    ],
  
    complexity: 3,
    capital_protected: false,
    coupon_type: "none",
    payoff_family: "bonus",

    key_terms: {
      maturity: "2 months to 6 years",
      bonus_level: "Predefined bonus paid at maturity",
      knock_in: "European or American",
      gearing: "Optional leverage on upside",
      cap: "Optional cap on final payoff",
    },
  
    payoff_mechanics: [
      "At maturity, the underlying level is observed",
      "If no knock-in event occurred during the life of the product, the investor receives at least the Bonus Level",
      "If the underlying finishes above the Bonus Level, upside participation applies (with optional gearing)",
      "If a knock-in event occurred, payoff becomes linear with the underlying final performance",
      "If capped, the final payoff is limited to the Cap Level",
      "If the underlying finishes below the knock-in threshold after a knock-in event, capital loss applies proportionally"
    ],
  
    scenarios: {
      bull: {
        underlying: "+25%",
        return: "+25% (or capped)",
        description: "Underlying rallies above bonus, investor participates in upside"
      },
      base: {
        underlying: "+2%",
        return: "Bonus Level",
        description: "Flat market, bonus is paid as KI not breached"
      },
      bear: {
        underlying: "-35%",
        return: "-35%",
        description: "Knock-in triggered and underlying ends below initial level"
      }
    },
  
    risks: [
      "Capital loss if knock-in is triggered",
      "No coupon payments",
      "Limited upside if capped",
      "Issuer credit risk"
    ],
  
    faq: [
      {
        q: "What happens if the market stays flat?",
        a: "The investor receives the predefined Bonus Level as long as the knock-in is not triggered."
      },
      {
        q: "Is the bonus guaranteed?",
        a: "The bonus is conditional on the knock-in barrier not being breached."
      }
    ],
  
    client_explanation:
      "This product allows investors to secure a predefined bonus return in flat or moderately rising markets while keeping exposure to the underlying.",
  
    sales_explanation:
      "Bonus Certificates monetize volatility by offering a buffer via the knock-in barrier while preserving upside participation.",
  
    sales_talking_points: [
      "Guaranteed bonus if no knock-in",
      "Downside buffer via KI mechanism",
      "Simple payoff versus autocalls",
      "Good alternative to direct equity exposure"
    ]
  },
  {
    id: "airbag-bonus",
    name: "Airbag Bonus Certificate",
    asset_class: "EQD",
    short_pitch: "Bonus certificate with airbag protection for softer landing",
    suitable_for: ["Risk-conscious bonus investors", "Those wanting extra protection", "Cautiously optimistic view"],
    complexity: 3,
    capital_protected: false,
    coupon_type: "bonus",
    payoff_family: "bonus",
    key_terms: {
      maturity: "2 months to 6 years",
      bonus_level: "100-110%",
      barrier: "60-70%",
      airbag: "Yes",
      barrier_type: "Continuous"
    },
    payoff_mechanics: [
      "Same as Bonus Certificate, but with airbag if barrier touched",
      "If barrier touched: loss calculated from barrier level, not 100%",
      "Airbag softens the landing below barrier",
      "Lower bonus level vs standard bonus (cost of airbag)"
    ],
    scenarios: {
      bull: { underlying: "+30%", return: "+30%", description: "Full underlying return" },
      base: { underlying: "+5%", return: "+15% (bonus)", description: "Bonus level paid" },
      bear: { underlying: "-50%", return: "-28.6%", description: "Airbag reduces loss (vs -50%)" }
    },
    risks: ["Still lose money if barrier touched", "Lower bonus than standard", "Complex calculation", "Path dependent"],
    faq: [
      { q: "How does airbag help?", a: "If barrier at 65% is touched and underlying ends at 50%, loss is (65-50)/65 = 23% instead of 50%." },
      { q: "Is it worth the lower bonus?", a: "Depends on your risk tolerance and view on tail risk." },
      { q: "Is the a capped version?", a: "Yes, a Capped Version can be selected at inception by investors" }
    ],
    client_explanation: "Airbag Bonus Certificate offers bonus returns with a softer landing if things go wrong. Even if markets fall a lot, your losses are cushioned.",
    sales_explanation: "Bonus + airbag = Forward + down-and-out put + put spread below barrier. More complex Greeks profile, particularly around barrier. Useful for risk-averse bonus buyers.",
    sales_talking_points: ["Best of both worlds - bonus + protection", "Appeals to cautious clients", "Differentiates from plain bonus"]
  },
  {
    id: "outperformer",
    name: "Outperformer",
    asset_class: "EQD",
  
    short_pitch:
      "Leveraged equity exposure offering enhanced upside participation in moderately bullish markets.",
  
    suitable_for: [
      "Bullish investors",
      "Growth-oriented strategies",
      "Investors seeking leveraged upside with defined structure"
    ],
  
    complexity: 3,
    capital_protected: false,
    coupon_type: "none",
    payoff_family: "participation",
  
    key_terms: {
      maturity: "2 to 6 years",
      coupon: "None",
      barrier: "Floor level and cap level",
      underlying: "Single asset or basket",
      feature: "Leveraged upside participation"
    },
  
    payoff_mechanics: [
      "Payoff is determined only at maturity",
      "If the underlying finishes above the cap level: Investor receives Floor Level + gearing × (Cap Level − Floor Level)",
      "If the underlying finishes between the floor level and the cap level: Investor receives Floor Level + gearing × (Underlying Level − Floor Level)",
      "If the underlying finishes below the floor level: Investor receives a reduced notional based on the final level of the underlying (capital loss)",
      "Gearing factor N is predefined at inception (typically between 1 and 3)",
      "Final basket performance can be calculated as Average, Best-of, or Worst-of"
    ],
  
    scenarios: {
      bull: {
        underlying: "+20%",
        return: "Leveraged upside payoff",
        description: "Positive performance amplified by gearing factor"
      },
      base: {
        underlying: "+5%",
        return: "Moderate upside",
        description: "Underlying rises but remains below cap"
      },
      bear: {
        underlying: "-30%",
        return: "-30%",
        description: "Underlying falls below floor, capital loss applies"
      }
    },
  
    risks: [
      "Capital loss if underlying finishes below floor level",
      "Upside capped if cap level is reached",
      "No periodic income",
      "Issuer credit risk"
    ],
  
    faq: [
      {
        q: "How is the upside enhanced?",
        a: "Positive performance above the floor level is multiplied by a predefined gearing factor."
      },
      {
        q: "Is there capital protection?",
        a: "No, capital is at risk if the underlying finishes below the floor level."
      }
    ],
  
    client_explanation:
      "This product is designed for investors with a bullish view, offering amplified upside potential in exchange for capped gains and downside risk.",
  
    sales_explanation:
      "Classic outperformer payoff: long call spread with leverage above the floor, financed by selling downside exposure. Pure directional structure.",
  
    sales_talking_points: [
      "Leveraged upside participation",
      "Clear bullish positioning",
      "Flexible basket construction",
      "Known payoff at inception"
    ]
  },
  {
    id: "tarn-slope",
    name: "TARN Slope",
    asset_class: "Rate",
  
    short_pitch:
      "Target redemption note linked to yield curve steepness",
  
    suitable_for: [
      "Yield-oriented investors",
      "Interest-rate market exposure seekers",
      "Investors expecting a positive or stable yield curve slope"
    ],
  
    complexity: 4,
    capital_protected: true,
    coupon_type: "fixed then floating",
    payoff_family: "tarn",
  
    key_terms: {
      maturity: "10 years",
      coupon: "0.75% fixed (Y1–Y4), then CMS slope-linked",
      barrier: "Not applicable",
      underlying: "CMS EUR 30Y – CMS EUR 5Y",
      feature: "Target redemption"
    },
  
    payoff_mechanics: [
      "Annual coupon payments",
      "From year 1 to 4, investor receives a fixed coupon of 0.75% p.a.",
      "From year 5 to 10, coupon equals max(0%; 300% × (CMS EUR 30Y – CMS EUR 5Y))",
      "Coupons continue until the total coupons paid reach the Targeted Coupon of 6.00%",
      "Once the Targeted Coupon is reached, the product is redeemed early",
      "At early redemption, investor receives 100% of the initial capital",
      "If not early redeemed, capital is fully repaid at maturity"
    ],
  
    scenarios: {
      bull: {
        underlying: "Steepening yield curve",
        return: "Early redemption after reaching 6%",
        description: "High CMS slope generates large coupons, triggering early redemption"
      },
      base: {
        underlying: "Moderately positive slope",
        return: "Coupons paid gradually until target is reached",
        description: "Product redeems before maturity once 6% total coupons are paid"
      },
      bear: {
        underlying: "Flat or inverted yield curve",
        return: "Capital repaid at maturity, low coupons",
        description: "CMS slope near zero leads to minimal coupons, no early redemption"
      }
    },
  
    risks: [
      "Low or zero coupons if yield curve is flat or inverted",
      "Reinvestment risk due to early redemption",
      "Issuer credit risk",
      "Coupon uncertainty after year 4"
    ],
  
    faq: [
      {
        q: "What is a Target Redemption Note?",
        a: "It is a structure that stops early once a predefined total coupon amount has been paid."
      },
      {
        q: "Is capital protected?",
        a: "Yes, 100% of the initial capital is repaid at maturity or at early redemption."
      }
    ],
  
    client_explanation:
      "You receive annual coupons linked to interest rate movements. Once the total coupons reach 6%, the product ends automatically and your capital is returned. Even if coupons are low, your capital is protected at maturity.",
  
    sales_explanation:
      "Classic CMS-slope TARN. Investor is long the curve steepness and short volatility on rates. Early redemption probability increases in a steepening environment. Capital protected structure funded by coupon cap.",
  
    sales_talking_points: [
      "Capital protected at maturity",
      "Exposure to EUR yield curve steepness",
      "Automatic early redemption once target is reached",
      "Simple interest-rate alternative to equity products"
    ]
  },
  {
    id: "zero_coupon_callable_rates",
    name: "ZC Digit Callable",
    asset_class: "Rate",
  
    short_pitch:
      "Capital-protected rate strategy offering boosted conditional coupons with issuer call probability.",
  
    suitable_for: [
      "Yield-enhancement investors",
      "Rate market strategies",
      "Defensive fixed-income profiles"
    ],
  
    complexity: 3,
    capital_protected: true,
    coupon_type: "conditional",
    payoff_family: "callable",
  
    key_terms: {
      maturity: "5Y / 7Y / 10Y",
      coupon: "Conditional annual coupon",
      barrier: "Coupon barrier above spot",
      underlying: "USD or EUR CMS 10Y",
      feature: "Issuer callable"
    },
  
    payoff_mechanics: [
      "Annual observation of the CMS 10Y rate",
      "If the underlying closes below the coupon barrier, a conditional coupon is recorded for the year",
      "If the condition is not met, no coupon is recorded for that year",
      "From year 1 onward, Issuer may call the note annually",
      "Upon issuer call, investor receives 100% of capital plus the sum of recorded conditional coupons",
      "If not called, at maturity investor receives 100% of capital plus the sum of recorded conditional coupons"
    ],
  
    scenarios: {
      bull: {
        underlying: "Rates decreasing or stable",
        return: "High conditional coupons, early issuer call",
        description: "Coupon condition frequently met, issuer likely calls early"
      },
      base: {
        underlying: "Slightly rising rates",
        return: "Coupons paid, medium duration",
        description: "Coupon barrier still met, callable probability remains high"
      },
      bear: {
        underlying: "Sharply rising rates",
        return: "Capital returned at maturity",
        description: "Coupon condition missed, but capital fully protected"
      }
    },
  
    risks: [
      "Issuer call limits duration and reinvestment",
      "Coupons not guaranteed",
      "Issuer credit risk",
      "No participation in rate upside beyond coupons"
    ],
  
    faq: [
      {
        q: "When are coupons paid?",
        a: "Coupons are conditional and recorded annually when the CMS rate is below the coupon barrier."
      },
      {
        q: "What happens if the note is called?",
        a: "You receive 100% of capital plus all recorded conditional coupons."
      }
    ],
  
    client_explanation:
      "This product allows you to earn attractive income as long as interest rates remain stable or decline, while fully protecting your capital at maturity.",
  
    sales_explanation:
      "Callable rate note combining digital-style conditional coupons with high issuer call probability. Enhanced yield versus vanilla callable bonds in stable or declining rate environments.",
  
    sales_talking_points: [
      "100% capital protection",
      "Boosted coupons versus standard callable notes",
      "High issuer call probability",
      "Efficient duration management"
    ]
  },
  {
    id: "bearish-autocall-rate",
    name: "Bearish Autocall Rate",
    asset_class: "Rate",
    short_pitch: "Autocall that benefits from falling interest rates",
    suitable_for: ["Those expecting rate cuts", "Defensive rate positioning", "Income with defined exit"],
    complexity: 4,
    capital_protected: false,
    coupon_type: "conditional",
    payoff_family: "rates-exotic",
    key_terms: {
      maturity: "5-10 years",
      coupon: "6-9% p.a.",
      autocall_trigger: "Rate falls below X%",
      reference_rate: "10Y swap rate",
      protection: "100% at maturity"
    },
    payoff_mechanics: [
      "Autocall triggers if reference rate falls BELOW trigger level",
      "Coupon paid if rate below coupon barrier",
      "Inverted structure: benefits from rate decreases",
      "At maturity: capital at risk if rates rise significantly"
    ],
    scenarios: {
      bull: { underlying: "10Y drops to 2%", return: "Early call + coupon", description: "Rate decline triggers call" },
      base: { underlying: "10Y stable at 3%", return: "Coupon paid", description: "No call but income earned" },
      bear: { underlying: "10Y rises to 5%", return: "-20% loss", description: "High rates = capital loss" }
    },
    risks: ["Rising rate risk", "Capital not protected", "Complexity", "Issuer risk", "Duration exposure"],
    faq: [
      { q: "Why is it called 'bearish'?", a: "It profits when rates fall ('bearish' on rates), opposite of typical rate products." },
      { q: "What if rates rise a lot?", a: "Capital loss proportional to rate increase, similar to being long duration." }
    ],
    client_explanation: "Bearish Autocall Rate pays you when interest rates fall. If rates drop enough, the note pays back early with a coupon. Rising rates can lead to losses.",
    sales_explanation: "Inverted autocall structure - call on rate declining below barrier. Effectively long duration with autocall overlay. Greeks: Positive duration, rate-linked Gamma at barriers.",
    sales_talking_points: ["Contrarian rate play", "Benefits from easing cycles", "Good for rate cut expectations"]
  },
  {
    id: "reverse-convertible",
    name: "Reverse Convertible",
    asset_class: "EQD",
    short_pitch: "A high guaranteed coupon in exchange for taking the downside of a stock below a barrier at maturity.",
    suitable_for: ["Yield seekers", "Neutral to moderately bullish investors", "Investors who would accept owning the stock at a discount"],
    complexity: 2,
    capital_protected: false,
    coupon_type: "fixed (guaranteed)",
    payoff_family: "reverse-convertible",
    key_terms: {
      maturity: "1 year",
      coupon: "10% p.a., paid whatever happens",
      strike: "100% of initial level",
      barrier: "60% (barrier version, observed at maturity)",
      underlying: "Single stock, index or worst-of basket",
      settlement: "Cash, or delivery of shares at the strike"
    },
    payoff_mechanics: [
      "The investor receives the coupon in all scenarios",
      "At maturity, if the underlying is at or above the barrier: 100% of capital is repaid",
      "If the underlying is below the barrier: the investor receives the underlying's performance (or the equivalent number of shares)",
      "The classic version has no barrier: any fall below the strike is passed on to the investor"
    ],
    scenarios: {
      bull: { underlying: "+15%", return: "+10%", description: "Coupon plus capital back: the upside of the stock is given up" },
      base: { underlying: "-25%", return: "+10%", description: "Above the 60% barrier: capital back plus the coupon" },
      bear: { underlying: "-50%", return: "-40%", description: "Below the barrier: -50% on the capital, partly offset by the 10% coupon" }
    },
    risks: ["Full downside below the barrier", "Upside capped at the coupon", "Issuer credit risk", "Physical delivery of falling shares", "Worst-of versions depend on correlation"],
    faq: [
      { q: "Why is the coupon so high?", a: "The investor sells a put on the underlying. Its premium, plus the bond interest, pays the coupon. Higher volatility means a higher coupon." },
      { q: "What is the difference with a barrier reverse convertible?", a: "The classic version loses as soon as the stock ends below the strike. The barrier version only loses if the stock ends below the barrier, in exchange for a lower coupon." },
      { q: "Can I receive shares instead of cash?", a: "Yes, with physical settlement you receive the shares at the strike price. You keep them, with their potential to recover, but also their risk." }
    ],
    client_explanation: "You receive a fixed coupon, for example 10% a year, whatever the market does. In return, if the stock falls a lot (below 60% of its starting level at maturity), you take that fall on your capital. You do not benefit if the stock rises.",
    sales_explanation: "Reverse convertible = bond + coupon - put. Barrier version: short down-and-in put (European barrier). Investor is short volatility and long the stock below the barrier. Greeks: short vega, positive delta, short gamma near the barrier at maturity.",
    sales_talking_points: ["Guaranteed coupon, paid in all scenarios", "40% buffer before any capital loss", "Higher coupons when volatility is high", "Simple, one-year building block of autocalls"]
  },
  {
    id: "cln",
    name: "CLN (Credit Linked Note)",
    asset_class: "Credit",
    short_pitch: "Enhanced yield by taking credit exposure to reference entity",
    suitable_for: ["Credit-savvy investors", "Yield seekers", "Those with specific credit views"],
    complexity: 3,
    capital_protected: false,
    coupon_type: "fixed",
    payoff_family: "credit-linked",
    key_terms: {
      maturity: "3-5 years",
      coupon: "SOFR + 200-400bps",
      reference_entity: "Corporate or sovereign",
      credit_events: "Default, failure to pay, restructuring",
      recovery: "Market standard (often 40%)"
    },
    payoff_mechanics: [
      "Fixed coupon paid until maturity or credit event",
      "If credit event occurs: note accelerates",
      "Recovery value paid (e.g., 40% of face value)",
      "If no credit event: 100% repayment at maturity"
    ],
    scenarios: {
      bull: { underlying: "No credit event", return: "+18% (3Y coupons)", description: "Full coupons + capital" },
      base: { underlying: "Spread widens", return: "+18% (MTM loss)", description: "Still get coupons if no event" },
      bear: { underlying: "Credit event", return: "-60%", description: "Only recovery rate returned" }
    },
    risks: ["Credit event risk", "Recovery rate uncertainty", "Issuer risk (double credit exposure)", "Spread volatility", "Liquidity"],
    faq: [
      { q: "What is a credit event?", a: "Typically default, failure to pay, or restructuring as defined by ISDA." },
      { q: "Who decides if credit event occurred?", a: "ISDA Determinations Committee for standardized definitions." }
    ],
    client_explanation: "A CLN pays you a higher coupon for taking on the credit risk of a company or country. If that entity defaults, you lose most of your investment. If they stay healthy, you earn attractive returns.",
    sales_explanation: "CLN = Bond + sold CDS protection. Investor is short credit protection. Greeks: Credit Delta (CS01), spread convexity. Key risks: jump-to-default, recovery rate uncertainty, double credit (issuer + reference).",
    sales_talking_points: ["Pure credit play", "Specific single-name exposure", "Higher yield than bonds often"]
  },
  {
    id: "leveraged-cln",
    name: "Leveraged CLN",
    asset_class: "Credit",
    short_pitch: "Amplified credit exposure for enhanced yield and risk",
    suitable_for: ["High risk tolerance investors", "Strong credit views", "Sophisticated credit investors"],
    complexity: 5,
    capital_protected: false,
    coupon_type: "fixed",
    payoff_family: "credit-linked",
    key_terms: {
      maturity: "3-5 years",
      coupon: "SOFR + 500-1000bps",
      leverage: "2-5x notional",
      reference_entity: "Corporate or basket",
      attachment: "Tranche structure possible"
    },
    payoff_mechanics: [
      "Coupon enhanced by leverage factor",
      "Credit exposure = leverage × notional",
      "Loss upon credit event = min(leverage × loss, 100%)",
      "Can lose entire principal on relatively small credit deterioration"
    ],
    scenarios: {
      bull: { underlying: "No credit event", return: "+35% (3Y leveraged coupon)", description: "Full leveraged coupons" },
      base: { underlying: "Spread widens 200bps", return: "-10% (MTM)", description: "Leveraged spread sensitivity" },
      bear: { underlying: "Credit event", return: "-100%", description: "Leveraged loss wipes out principal" }
    },
    risks: ["Magnified credit risk", "Can lose 100% on partial default", "Complex valuation", "Issuer risk", "Liquidity"],
    faq: [
      { q: "How does leverage work?", a: "You have credit exposure to 3x or 5x the notional, amplifying both gains and losses." },
      { q: "Can I lose more than invested?", a: "No, but you can easily lose 100% of principal with leveraged credit exposure." }
    ],
    client_explanation: "Leveraged CLN multiplies your credit exposure. Higher coupons, but losses are also multiplied. Only for investors very confident in the credit quality of the reference.",
    sales_explanation: "Leveraged CLN = Bond + leveraged CDS. Can be unfunded or first-loss tranche equivalent. Greeks: Amplified CS01, non-linear loss profile. Requires careful sizing and credit analysis.",
    sales_talking_points: ["Maximum yield extraction from credit views", "For high conviction positions", "Clear risk/return tradeoff"]
  }
];

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PRODUCTS;
}
