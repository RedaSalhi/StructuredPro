// ============================================
// INTERVIEW PREP - question bank
// Questions are the ones candidates report for structuring and
// derivatives interviews (sources listed in INTERVIEW_SOURCES).
// Wording is paraphrased; answers are written for this site.
// level: 1 = analyst basics, 2 = core desk knowledge, 3 = advanced
// link: an instrument id (Options & Bonds) or a product id (Products Library)
// ============================================

const INTERVIEW_TOPICS = {
  options: { name: 'Options & Greeks', icon: 'sigma' },
  vol: { name: 'Volatility', icon: 'activity' },
  exotics: { name: 'Exotics & Barriers', icon: 'shuffle' },
  products: { name: 'Structured Products', icon: 'blocks' },
  rates: { name: 'Rates & Bonds', icon: 'landmark' },
  credit: { name: 'Credit', icon: 'shield-alert' },
  pricing: { name: 'Pricing & Hedging', icon: 'calculator' },
  markets: { name: 'Markets & Pitch', icon: 'presentation' },
  brain: { name: 'Probability', icon: 'dices' },
  fit: { name: 'The Role', icon: 'briefcase' }
};

const INTERVIEW_SOURCES = {
  glassdoor: { name: 'Glassdoor (candidate reports)', url: 'https://www.glassdoor.com/Interview/derivative-structuring-interview-questions-SRCH_KO0,22.htm' },
  quantt: { name: 'Quantt, derivatives pricing questions', url: 'https://www.quantt.co.uk/resources/derivatives-pricing-interview-questions' },
  quantvault: { name: 'QuantVault, Barclays questions', url: 'https://quantvault.org/barclays-interview-questions.html' },
  cisi: { name: 'CISI, structured products explained', url: 'https://cisi.org/cisiweb2/cisi-news/the-review-article/ask-the-experts-structured-products' },
  classic: { name: 'Classic desk question', url: null }
};

const INTERVIEW_QUESTIONS = [
  // ---------------- OPTIONS & GREEKS ----------------
  {
    topic: 'options', level: 1, source: 'glassdoor', link: 'call',
    q: 'What is an option? Explain a call and a put.',
    a: 'An option gives the right, not the obligation, to buy (call) or sell (put) an underlying at a fixed strike, at or before expiry. The buyer pays a premium. Payoffs at expiry: \\(\\max(S_T-K,0)\\) for a call, \\(\\max(K-S_T,0)\\) for a put. The buyer’s loss is limited to the premium; the seller’s risk can be large.'
  },
  {
    topic: 'options', level: 1, source: 'glassdoor', link: 'call',
    q: 'What are the Greeks? Define delta, gamma, vega and theta.',
    a: 'Sensitivities of the option price. Delta: change in price for a 1-unit move in spot. Gamma: change in delta for a move in spot (convexity). Vega: change in price for a 1 vol point move in implied volatility. Theta: change in price as one day passes. Rho is the sensitivity to rates.'
  },
  {
    topic: 'options', level: 1, source: 'quantt', link: 'put',
    q: 'What is the delta of an at-the-money call? And of an at-the-money put?',
    a: 'Roughly 0.5 for the call (a bit above, since \\(N(d_1)\\) with \\(d_1>0\\) when rates and vol push the forward up), and roughly −0.5 for the put. Put delta = call delta − 1 (without dividends).'
  },
  {
    topic: 'options', level: 1, source: 'glassdoor', link: 'call',
    q: 'Draw delta, gamma and vega of a call as a function of spot.',
    a: 'Delta is an S-curve from 0 (deep OTM) to 1 (deep ITM), steepest around the strike. Gamma is a bell centred near the strike, and gets taller and narrower as expiry approaches. Vega is also bell-shaped around the strike, but grows with time to maturity instead of shrinking.'
  },
  {
    topic: 'options', level: 2, source: 'quantt', link: 'call',
    q: 'Where is gamma the largest, and why?',
    a: 'At the money and close to expiry. There, a small move in spot changes a lot the probability of ending in the money, so delta swings from near 0 to near 1. Far from the strike, or with a lot of time left, delta moves slowly.'
  },
  {
    topic: 'options', level: 1, source: 'quantt', link: 'call',
    q: 'Why is the theta of a long call negative?',
    a: 'The option loses time value as expiry approaches: there is less time for a favourable move. A long option is long gamma, and in Black-Scholes the gamma gain and the theta cost offset each other: \\(\\Theta + \\tfrac12\\sigma^2S^2\\Gamma = rV - rS\\Delta\\). You pay theta to own convexity.'
  },
  {
    topic: 'options', level: 2, source: 'quantt', link: 'call',
    q: 'Give a quick approximation of the price and the vega of an at-the-money call.',
    a: 'Price ≈ \\(0.4\\,S\\,\\sigma\\sqrt{T}\\). With S = 100, σ = 20 %, T = 1: about 8. Vega ≈ \\(0.4\\,S\\sqrt{T}\\) per unit of vol, so about 0.4 per vol point here. Both come from \\(N\'(0) = 1/\\sqrt{2\\pi} \\approx 0.4\\).'
  },
  {
    topic: 'options', level: 1, source: 'glassdoor', link: 'call',
    q: 'What is the effect of higher interest rates on calls and puts?',
    a: 'Higher rates raise the forward \\(F = S e^{(r-q)T}\\) and lower the present value of the strike. Calls become more expensive, puts cheaper (positive rho for calls, negative for puts). For structured products, higher rates also make the zero-coupon cheaper, which leaves a bigger option budget.'
  },
  {
    topic: 'options', level: 2, source: 'quantvault', link: 'put',
    q: 'State put-call parity, with dividends. How would you arbitrage a violation?',
    a: '\\(C - P = S_0 e^{-qT} - K e^{-rT}\\). If calls are too expensive, sell the call, buy the put and the stock (adjusted for dividends) and borrow \\(K e^{-rT}\\): the position is riskless at expiry and locks in the mispricing. It only holds for European options.'
  },
  {
    topic: 'options', level: 2, source: 'quantvault', link: 'call',
    q: 'When is it optimal to exercise an American call early? An American put?',
    a: 'Never for a call on a non-dividend stock: the option is worth more alive (time value, and you delay paying the strike). It can be optimal just before a large dividend. A deep ITM American put can be worth exercising early to receive the strike now and earn interest on it.'
  },
  {
    topic: 'options', level: 2, source: 'quantvault', link: 'butterfly',
    q: 'Why must call prices be convex in the strike?',
    a: 'A butterfly (long \\(K-h\\), short 2 × \\(K\\), long \\(K+h\\)) has a non-negative payoff, so its price must be ≥ 0, which is convexity. In the limit, the second derivative of the call price in strike gives the risk-neutral density: \\(\\partial^2 C/\\partial K^2 = e^{-rT} f(K)\\).'
  },
  {
    topic: 'options', level: 1, source: 'glassdoor', link: 'straddle',
    q: 'Name some option strategies and the market view behind each.',
    a: 'Bull call spread: moderately bullish, cheaper than a call. Bear put spread: moderately bearish. Straddle / strangle: long volatility, big move either way. Butterfly: price stays near a level. Collar: protect a stock position for free by selling upside. Risk reversal: directional view plus a skew view.'
  },

  // ---------------- VOLATILITY ----------------
  {
    topic: 'vol', level: 1, source: 'quantt', link: 'straddle',
    q: 'What is the difference between implied and realised volatility?',
    a: 'Realised vol is measured on past returns. Implied vol is the number that makes Black-Scholes match the market price: the market’s forward-looking estimate plus a risk premium. Implied is usually above realised on indices (the variance risk premium), which is why selling options earns money on average.'
  },
  {
    topic: 'vol', level: 2, source: 'quantt', link: 'risk-reversal',
    q: 'Why is there a skew on equity indices if Black-Scholes assumes one volatility?',
    a: 'Black-Scholes assumes lognormal returns with constant vol, which is wrong: markets crash more than they rally, vol rises when spot falls, and investors pay up for downside protection. Low-strike puts therefore trade at higher implied vol. Equity skew is negative; FX and commodities can show a smile.'
  },
  {
    topic: 'vol', level: 2, source: 'quantt', link: 'risk-reversal',
    q: 'What is the difference between a smile and a skew?',
    a: 'A smile is roughly symmetric: both OTM puts and OTM calls are more expensive than ATM (typical in FX). A skew is asymmetric: implied vol decreases with strike (typical in equity), because the downside is feared more than the upside.'
  },
  {
    topic: 'vol', level: 2, source: 'quantt', link: 'straddle',
    q: 'What does an upward-sloping volatility term structure tell you?',
    a: 'Short-dated implied vol is below long-dated: the market is calm now and expects uncertainty to rise or mean-revert to a higher level. It is the normal shape. After a shock, the curve inverts: short-dated vol spikes above long-dated.'
  },
  {
    topic: 'vol', level: 3, source: 'quantt', link: 'risk-reversal',
    q: 'How would you trade a view that index skew is too steep?',
    a: 'Sell the expensive downside and buy the cheaper upside: a risk reversal (sell an OTM put, buy an OTM call), delta-hedged so you are not taking a directional view. You profit if skew flattens. Watch the risk: you are short a crash.'
  },
  {
    topic: 'vol', level: 3, source: 'quantt', link: 'variance-swap',
    q: 'How do you replicate a variance swap? What is its fair strike?',
    a: 'With a static strip of OTM options weighted by \\(1/K^2\\), plus a delta hedge: the strip replicates a log contract, whose value is linked to expected variance. Fair variance: \\(K_{var} = \\frac{2e^{rT}}{T}\\left[\\int_0^F \\frac{P(K)}{K^2}dK + \\int_F^\\infty \\frac{C(K)}{K^2}dK\\right]\\). Because of skew, it trades above ATM vol.'
  },
  {
    topic: 'vol', level: 2, source: 'quantt', link: 'straddle',
    q: 'How do you manage vega risk across strikes and maturities?',
    a: 'Bucket the vega by maturity and by strike (or moneyness) instead of one total number, because the surface does not move in parallel. Hedge each bucket with liquid vanillas; long-dated and skew exposures are often the hardest and are warehoused or recycled through other products.'
  },

  // ---------------- EXOTICS ----------------
  {
    topic: 'exotics', level: 1, source: 'quantt', link: 'down-and-in-put',
    q: 'What is a barrier option? Explain knock-in and knock-out.',
    a: 'An option that is activated (knock-in) or cancelled (knock-out) if the underlying touches a barrier. In-out parity: knock-in + knock-out with the same barrier = the vanilla. Barriers are cheaper than vanillas, which is why structured products use them.'
  },
  {
    topic: 'exotics', level: 2, source: 'classic', link: 'down-and-in-put',
    q: 'Why does the down-and-in put matter so much in structured products?',
    a: 'It is the capital-at-risk clause of autocalls, Phoenix and barrier reverse convertibles: the investor sells it. Its premium finances the coupon. When the underlying approaches the barrier, the bank’s hedge (long the DIP) has large gamma and vega, which is a key desk risk.'
  },
  {
    topic: 'exotics', level: 2, source: 'classic', link: 'down-and-in-put',
    q: 'Continuous versus European barrier: which is more expensive for the investor?',
    a: 'With a continuous barrier, any touch during the life activates the put, so the DIP is worth more and the investor (who sells it) receives more, i.e. a higher coupon, but takes more risk. A European barrier (observed only at maturity) is safer for the investor and pays a lower coupon.'
  },
  {
    topic: 'exotics', level: 1, source: 'quantt', link: 'asian',
    q: 'Why is an Asian option cheaper than the vanilla with the same strike?',
    a: 'It pays on the average price, and an average is less volatile than the final price (roughly \\(\\sigma/\\sqrt3\\) for a continuous arithmetic average). Lower effective volatility means a lower premium.'
  },
  {
    topic: 'exotics', level: 2, source: 'glassdoor', link: 'digital-call',
    q: 'How do you price and hedge a digital call?',
    a: 'Price: \\(e^{-rT}N(d_2)\\) per unit paid. It equals minus the derivative of the call price in strike, so it is replicated by a tight call spread: \\((C(K-\\epsilon) - C(K))/\\epsilon\\). When a bank sells a digital it hedges with a call spread that slightly over-replicates the payoff: this caps the gamma near the strike at expiry and makes the digital a bit more expensive for the client.'
  },
  {
    topic: 'exotics', level: 2, source: 'classic', link: 'worst-of-put',
    q: 'Is a worst-of investor long or short correlation? Why?',
    a: 'Long correlation: they lose when correlation falls. The investor sells a put on the worst performer: with low correlation, the stocks move apart and one of them is more likely to fall a lot. Lower correlation makes the worst-of put more valuable, which raises the coupon but also the risk.'
  },
  {
    topic: 'exotics', level: 3, source: 'quantt', link: 'cliquet',
    q: 'What is a cliquet and why is it hard to price?',
    a: 'A series of forward-starting options whose returns are locally capped and floored, then summed (often with a global floor). It depends on forward volatility and forward skew, which vanillas do not pin down, so the price is highly model-dependent (local vol vs stochastic vol give different answers).'
  },
  {
    topic: 'exotics', level: 2, source: 'classic', link: 'quanto',
    q: 'What is a quanto and what drives its adjustment?',
    a: 'An option on a foreign asset paid in the investor’s currency at a fixed rate. The forward is adjusted by \\(-\\rho\\,\\sigma_S\\sigma_{FX}\\): the correlation between the asset and the exchange rate. A quanto Nikkei note for a euro investor removes the FX risk but has a correlation risk for the bank.'
  },

  // ---------------- STRUCTURED PRODUCTS ----------------
  {
    topic: 'products', level: 1, source: 'glassdoor', link: 'reverse-convertible',
    q: 'What is a structured product?',
    a: 'A note issued by a bank that combines a bond (or deposit) with derivatives to create a tailored payoff: capital protection, enhanced yield or leveraged participation. It carries the issuer’s credit risk, and its terms depend on rates, volatility, dividends and correlation at launch.'
  },
  {
    topic: 'products', level: 1, source: 'glassdoor', link: 'reverse-convertible',
    q: 'In a reverse convertible, which option is the client short?',
    a: 'A put at the strike (usually 100 %). Reverse convertible = bond + coupon − put. The put premium, plus the bond interest, pays the high coupon. In the barrier (or multi-barrier) version, the client is short a down-and-in put, so they only lose if the barrier is breached.'
  },
  {
    topic: 'products', level: 1, source: 'glassdoor', link: 'phoenix_autocall',
    q: 'Explain how an autocall works.',
    a: 'On each observation date, if the underlying is above the autocall level (often 100 %), the note redeems early with 100 % plus a coupon. If it never autocalls, at maturity the investor gets 100 % if the underlying is above the protection barrier, and the full loss of the underlying below it. The investor is short a down-and-in put and short volatility.'
  },
  {
    topic: 'products', level: 2, source: 'cisi', link: 'phoenix_autocall',
    q: 'Why does an autocall pay more than a reverse convertible with the same barrier?',
    a: 'Because it ends early in the good scenarios: when the market rises, the investor is called back and loses the remaining coupons, which reduces the cost of the product for the bank. That saving funds a higher coupon. The expected life is shorter than the maturity.'
  },
  {
    topic: 'products', level: 2, source: 'classic', link: 'phoenix_autocall',
    q: 'What is the difference between a Phoenix and an Athena autocall?',
    a: 'Athena: the coupon is paid only at autocall (it accumulates, “snowball”). Phoenix: a conditional coupon is paid on each date when the underlying is above a coupon barrier (often 60–70 %), even if it does not autocall; with a memory feature, missed coupons are recovered later.'
  },
  {
    topic: 'products', level: 2, source: 'classic', link: 'phoenix_autocall',
    q: 'How does the coupon of an autocall react to volatility, rates, dividends and correlation?',
    a: 'Higher vol: the sold DIP is worth more, so the coupon goes up. Higher rates: cheaper funding and zero-coupon, coupon up. Higher dividends: lower forward, the put is worth more, coupon up (but the investor takes dividend risk). Lower correlation on a worst-of: coupon up. Longer maturity and lower barriers move it too.'
  },
  {
    topic: 'products', level: 1, source: 'glassdoor', link: 'bonus_certificate',
    q: 'How is a bonus certificate constructed?',
    a: 'Long the underlying (a zero-strike call) plus a down-and-out put struck at the bonus level. If the barrier is never touched, the investor receives at least the bonus level; if it is touched, the put disappears and the certificate follows the underlying. A capped version adds a short call.'
  },
  {
    topic: 'products', level: 1, source: 'classic', link: 'zero-coupon-bond',
    q: 'How do you build a 100 % capital-protected note? What drives the participation?',
    a: 'Buy a zero-coupon bond that grows back to 100 at maturity; spend the rest (minus fees) on calls. Participation = option budget / call price. It rises with interest rates (cheaper zero), lower volatility (cheaper calls), longer maturity and a wider issuer spread, and falls with fees.'
  },
  {
    topic: 'products', level: 2, source: 'glassdoor', link: 'phoenix_autocall',
    q: 'Pitch a structured product for the current market.',
    a: 'Start from the view and the client: e.g. “equity markets are range-bound, vol is elevated, the client wants income”. Propose a Phoenix on an index with a 60 % European barrier: high conditional coupon thanks to the vol, early redemption if markets recover. Give the main risks (barrier, issuer credit, liquidity) and an alternative for a more defensive client.'
  },
  {
    topic: 'products', level: 2, source: 'glassdoor', link: 'phoenix_autocall',
    q: 'What is a softcall (issuer-callable) note, and how does the trader manage it?',
    a: 'The issuer, not a market trigger, decides whether to call. The bank will call when the note is expensive for it (rates fell, the product is deep in the money for the investor). The trader values it as a Bermudan option and hedges the expected call schedule; the risk is the exercise policy and the model used for it.'
  },
  {
    topic: 'products', level: 3, source: 'classic', link: 'phoenix_autocall',
    q: 'What risks does the bank keep after selling an autocall?',
    a: 'Long vol and long the DIP, so: gamma and vega near the barrier, skew, dividend risk (long dividends), correlation for worst-ofs, and the early-redemption uncertainty. Many banks have sold the same profile, so the street is long the same exposures and recycles them through vol and dividend markets.'
  },
  {
    topic: 'products', level: 2, source: 'classic', link: 'orion',
    q: 'Who pays the fees in a structured product, and where are they?',
    a: 'They are built into the price: the note is issued at 100 but its fair value at launch is lower (e.g. 97–98). The difference covers distribution and the issuer’s margin. The issuer’s funding spread on the bond part is also a source of value. Disclosure is required in the KID / PRIIPs documents.'
  },

  // ---------------- RATES & BONDS ----------------
  {
    topic: 'rates', level: 1, source: 'classic', link: 'fixed-rate-bond',
    q: 'Why do bond prices fall when yields rise?',
    a: 'A bond’s price is the present value of fixed cash flows. If the discount rate (yield) goes up, each cash flow is worth less today, so the price falls. The longer the bond, the bigger the effect.'
  },
  {
    topic: 'rates', level: 1, source: 'quantt', link: 'fixed-rate-bond',
    q: 'What is DV01? Estimate it for a 5-year bond at par.',
    a: 'The price change for a 1 basis point move in yield: \\(DV01 \\approx D_{mod} \\times P \\times 0.0001\\). A 5-year par bond with a 4 % coupon has a modified duration of about 4.5, so DV01 ≈ 4.5 × 100 × 0.0001 = 0.045 per 100 of notional (4,500 per 10m).'
  },
  {
    topic: 'rates', level: 2, source: 'classic', link: 'fixed-rate-bond',
    q: 'What are duration and convexity?',
    a: 'Duration is the weighted average time of the cash flows, and (modified) the first-order price sensitivity to yield. Convexity is the second-order term: \\(\\frac{\\Delta P}{P} \\approx -D\\,\\Delta y + \\tfrac12 C\\,(\\Delta y)^2\\). Positive convexity means the bond gains more when yields fall than it loses when they rise.'
  },
  {
    topic: 'rates', level: 2, source: 'classic', link: 'callable-bond',
    q: 'Why does a callable bond have negative convexity?',
    a: 'The investor is short a call to the issuer. When yields fall, the issuer is likely to call, so the price is capped near the call price instead of rising. The price-yield curve bends down, and the investor is paid a higher coupon for that.'
  },
  {
    topic: 'rates', level: 2, source: 'quantt', link: 'zero-coupon-bond',
    q: 'You have 1Y, 2Y, 5Y and 10Y yields. How do you get the 7Y?',
    a: 'Interpolate between 5Y and 10Y: linearly on yields as a first answer (7Y ≈ 5Y + 2/5 × (10Y − 5Y)). On a desk you would rather bootstrap discount factors and interpolate on log discount factors or forward rates to keep forwards smooth and positive.'
  },
  {
    topic: 'rates', level: 3, source: 'quantt', link: 'callable-bond',
    q: 'What is the difference between a 2y×10y swaption and a 2-year option on a 10-year bond?',
    a: 'Both give rate exposure in 2 years on a 10-year tenor, but the swaption is an option on a forward swap rate (priced with an annuity numeraire, often in a normal / Bachelier model), while the bond option is on a price. They differ by the convexity between yield and price, the credit of the bond, and the delivery.'
  },
  {
    topic: 'rates', level: 1, source: 'classic', link: 'frn',
    q: 'How does a floating-rate note behave when rates move?',
    a: 'Its coupon resets to the reference rate plus a spread, so its price stays close to par: duration is only the time to the next reset. The remaining sensitivity is to the credit spread (spread duration), not to rates.'
  },
  {
    topic: 'rates', level: 2, source: 'classic', link: 'range-accrual',
    q: 'What is a range accrual, and what option is the investor short?',
    a: 'The coupon accrues each day the reference rate stays inside a range. It is a strip of daily digitals (one per day, paying if the rate is in the range). The investor is short volatility: the higher the vol, the more days fall outside the range. Often issuer-callable as well.'
  },
  {
    topic: 'rates', level: 2, source: 'classic', link: 'tarn-slope',
    q: 'How does a TARN work?',
    a: 'A Target Accrual Redemption Note pays coupons (often on a rate or a slope) until their sum reaches a target, then redeems early. The life of the note is uncertain and depends on the path of rates, so it is priced by Monte Carlo and the main risk is in the correlation and volatility of the rates involved.'
  },

  // ---------------- CREDIT ----------------
  {
    topic: 'credit', level: 1, source: 'glassdoor', link: 'cln',
    q: 'What is a credit-linked note (CLN)?',
    a: 'A note that pays an enhanced coupon unless a reference entity suffers a credit event (default, failure to pay, restructuring). CLN = funded note + sold CDS protection. On a credit event, coupons stop and the investor receives the recovery value. The investor bears both the reference and the issuer credit risk.'
  },
  {
    topic: 'credit', level: 1, source: 'quantt', link: 'cln',
    q: 'What does a 5-year CDS spread of 200 bps mean?',
    a: 'The protection buyer pays 2 % a year of the notional to be covered against default for 5 years. With the credit triangle, \\(\\lambda \\approx s/(1-R) = 2\\%/0.6 \\approx 3.3\\%\\) a year default intensity for a 40 % recovery, so about 15 % cumulative default probability over 5 years.'
  },
  {
    topic: 'credit', level: 2, source: 'classic', link: 'corporate-bond',
    q: 'What is the difference between Z-spread, I-spread and asset swap spread?',
    a: 'I-spread: bond yield minus the swap rate of the same maturity. Z-spread: the constant spread added to the whole swap curve that reprices the bond. Asset swap spread: the spread over the floating leg when the bond is swapped to floating at par. They are close for bonds near par and differ otherwise.'
  },
  {
    topic: 'credit', level: 2, source: 'classic', link: 'coco-at1',
    q: 'What is an AT1 / CoCo bond?',
    a: 'A perpetual bank bond that converts into equity or is written down if the bank’s capital ratio (CET1) falls below a trigger, or if the regulator decides so. Coupons can be cancelled. It pays a high coupon for equity-like risk, as Credit Suisse holders saw in 2023 when AT1s were written down to zero.'
  },
  {
    topic: 'credit', level: 2, source: 'classic', link: 'cln',
    q: 'What is a repack and why use an SPV?',
    a: 'A special purpose vehicle buys an existing bond, enters a swap with the bank and issues a new note with the cash flows the investor wants (another currency, floating instead of fixed, a different maturity). The SPV isolates the assets from the arranging bank; the investor’s risk is mainly the collateral and the swap counterparty.'
  },

  // ---------------- PRICING & HEDGING ----------------
  {
    topic: 'pricing', level: 1, source: 'quantt', link: 'call',
    q: 'What are the main assumptions of Black-Scholes? Which one matters most?',
    a: 'Lognormal prices (constant vol and drift), continuous trading with no transaction costs, constant rates, no arbitrage, and the ability to short. Constant volatility is the most violated, hence the smile; continuous hedging matters too (discrete hedging leaves an error).'
  },
  {
    topic: 'pricing', level: 2, source: 'quantt', link: 'call',
    q: 'Write down the Black-Scholes formula for a call.',
    a: '\\(C = S_0 e^{-qT} N(d_1) - K e^{-rT} N(d_2)\\), with \\(d_{1,2} = \\frac{\\ln(S_0/K) + (r - q \\pm \\frac12\\sigma^2)T}{\\sigma\\sqrt T}\\). \\(N(d_2)\\) is the risk-neutral probability of exercise; \\(N(d_1)\\) is the delta.'
  },
  {
    topic: 'pricing', level: 1, source: 'glassdoor', link: 'call',
    q: 'What is delta hedging?',
    a: 'Holding −Δ units of the underlying against an option so that the position is insensitive to small moves in spot. The hedge must be rebalanced as delta changes (gamma). A delta-hedged long option earns money when realised vol is above the implied vol paid.'
  },
  {
    topic: 'pricing', level: 3, source: 'quantvault', link: 'call',
    q: 'What is the P&L of a delta-hedged option over one day?',
    a: '\\(P\\&L \\approx \\tfrac12\\Gamma S^2\\left[\\left(\\frac{\\Delta S}{S}\\right)^2 - \\sigma_{impl}^2\\,\\Delta t\\right]\\). You gain if the realised move is bigger than what implied vol priced in. With discrete hedging this error does not vanish; its standard deviation scales like \\(1/\\sqrt{N}\\) in the number of rebalancings.'
  },
  {
    topic: 'pricing', level: 2, source: 'quantvault', link: 'asian',
    q: 'How do you price a product by Monte Carlo, and how do you reduce the variance?',
    a: 'Simulate many risk-neutral paths of the underlyings (correlated with a Cholesky decomposition), compute the payoff on each path, discount and average. Error falls like \\(1/\\sqrt N\\). Variance reduction: antithetic paths, control variates (e.g. a geometric Asian with a closed form for an arithmetic Asian), quasi-random numbers, importance sampling for barriers.'
  },
  {
    topic: 'pricing', level: 3, source: 'classic', link: 'down-and-in-put',
    q: 'Local vol or stochastic vol: which would you use for an autocall?',
    a: 'Local vol fits today’s surface exactly and is standard for barriers and autocalls on one asset, but its forward skew flattens too fast. Stochastic vol (Heston, SLV) gives more realistic dynamics of the smile, which matters for forward-starting features and cliquets. Many desks use stochastic-local vol to get both.'
  },
  {
    topic: 'pricing', level: 3, source: 'quantvault', link: 'call',
    q: 'How does the Merton jump-diffusion model change option prices?',
    a: 'It adds Poisson jumps with lognormal sizes to the diffusion. The price is a weighted sum of Black-Scholes prices, with Poisson weights on the number of jumps. Jumps fatten the tails, which produces a steep short-dated skew that pure diffusion cannot reproduce.'
  },

  // ---------------- MARKETS ----------------
  {
    topic: 'markets', level: 1, source: 'glassdoor', link: null,
    q: 'Where do you see the market going? Which product would you pitch for that view?',
    a: 'Have one clear view with two or three supporting points (rates, earnings, volatility level), then link it to a payoff: range-bound market → Phoenix or reverse convertible; moderately bullish → capped participation or bonus certificate; bearish but needs protection → capital-protected note with a put. Always name the risk.'
  },
  {
    topic: 'markets', level: 1, source: 'classic', link: null,
    q: 'What is the VIX (or VSTOXX)?',
    a: 'An index of the 30-day implied volatility of the S&P 500 (Euro Stoxx 50 for VSTOXX), computed from a strip of options like a variance swap. It usually rises when markets fall. High levels mean expensive protection and attractive coupons for products that sell volatility.'
  },
  {
    topic: 'markets', level: 2, source: 'classic', link: null,
    q: 'How do falling interest rates affect the structured products you can offer?',
    a: 'The zero-coupon becomes more expensive, so capital protection eats more of the budget and participation falls. Products move toward capital at risk (autocalls, reverse convertibles) to keep coupons attractive, or toward longer maturities and lower protection levels.'
  },

  // ---------------- PROBABILITY ----------------
  {
    topic: 'brain', level: 1, source: 'quantvault', link: null,
    q: 'You flip a fair coin until you get two heads in a row. What is the expected number of flips?',
    a: '6. Let \\(E\\) be the expected number from the start and \\(E_H\\) after one head. \\(E = 1 + \\tfrac12 E_H + \\tfrac12 E\\) and \\(E_H = 1 + \\tfrac12\\cdot0 + \\tfrac12 E\\). Solving gives \\(E = 6\\).'
  },
  {
    topic: 'brain', level: 2, source: 'quantvault', link: null,
    q: 'How do you generate two correlated normal variables?',
    a: 'Take two independent standard normals \\(Z_1, Z_2\\) and set \\(X = Z_1\\), \\(Y = \\rho Z_1 + \\sqrt{1-\\rho^2}\\,Z_2\\). For more assets, use the Cholesky factor of the correlation matrix. This is exactly how worst-of products are simulated.'
  },
  {
    topic: 'brain', level: 2, source: 'quantvault', link: null,
    q: 'A stock follows a Brownian motion with no drift. What is the probability it touches a barrier below the start before maturity?',
    a: 'By the reflection principle, \\(P(\\min_{t\\le T} W_t \\le -b) = 2\\,P(W_T \\le -b) = 2N(-b/\\sigma\\sqrt T)\\). The probability of touching is twice the probability of ending below. It is why continuous barriers are much more likely to be hit than European ones.'
  },
  {
    topic: 'brain', level: 1, source: 'classic', link: null,
    q: 'Expected value of a fair die if you can roll once more and keep the second roll?',
    a: 'Keep the first roll if it is 4, 5 or 6 (above the expected 3.5 of a new roll), otherwise roll again: \\(\\tfrac12 \\times 5 + \\tfrac12 \\times 3.5 = 4.25\\). It is an early-exercise decision, like an American option.'
  },

  // ---------------- THE ROLE ----------------
  {
    topic: 'fit', level: 1, source: 'glassdoor', link: null,
    q: 'Why structuring and not trading or sales?',
    a: 'Structuring sits between the three: you design the payoff with sales and the client, price it with the trader and make sure it can be hedged, documented and issued. It needs product creativity, pricing intuition and communication. Answer with a concrete example of when you enjoyed building something end to end.'
  },
  {
    topic: 'fit', level: 1, source: 'classic', link: null,
    q: 'What does a structurer do on a typical day?',
    a: 'Answers pricing requests from sales, solves for coupons or barriers that hit a target price, checks the trade with traders and risk, prepares term sheets and final terms, launches issuances, and builds new payoffs or tools. A lot of the job is turning a client idea into something priceable and documented.'
  },
  {
    topic: 'fit', level: 2, source: 'classic', link: null,
    q: 'A client wants a 3-year product with 100 % protection and 10 % a year. What do you tell them?',
    a: 'That it is not achievable with today’s rates: the zero-coupon leaves only a few percent of option budget. Offer trade-offs: lower protection (90 %), capital at risk with a barrier, a longer maturity, a conditional coupon, or a worst-of basket. Make the trade-off explicit: more yield always means more risk.'
  }
];
