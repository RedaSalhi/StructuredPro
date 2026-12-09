// ============================================
// OPTIONS & BONDS - Instrument Data Model
// ============================================
// family: 'vanilla' | 'strategy' | 'exotic' | 'bond'
// formulas[].tex is LaTeX rendered with KaTeX. Inline math in text uses \( ... \).
// chart drives the plots on the detail page (see fundamentals.js).

const INSTRUMENT_FAMILIES = {
  vanilla: { label: 'Vanilla Option', short: 'Vanilla' },
  strategy: { label: 'Option Strategy', short: 'Strategy' },
  exotic: { label: 'Exotic Option', short: 'Exotic' },
  bond: { label: 'Bond', short: 'Bond' }
};

const INSTRUMENTS = [

  // ==========================================================
  // VANILLA OPTIONS
  // ==========================================================
  {
    id: 'call',
    name: 'Call Option',
    family: 'vanilla',
    tag: 'European',
    short_pitch: 'The right, not the obligation, to buy the underlying at a fixed strike on a given date.',
    complexity: 1,
    view: 'Bullish',
    key_terms: { strike: 'K = 100', premium: 'Paid upfront by the buyer', max_loss: 'Premium paid', max_gain: 'Unlimited', exercise: 'European (at expiry)' },
    formulas: [
      { label: 'Payoff at expiry', tex: String.raw`\text{Payoff} = \max(S_T - K,\ 0)` },
      { label: 'Black-Scholes price', tex: String.raw`C = S_0 e^{-qT} N(d_1) - K e^{-rT} N(d_2)` },
      { label: 'With', tex: String.raw`d_1 = \frac{\ln(S_0/K) + (r - q + \tfrac{1}{2}\sigma^2)T}{\sigma\sqrt{T}}, \qquad d_2 = d_1 - \sigma\sqrt{T}` },
      { label: 'Delta', tex: String.raw`\Delta_C = e^{-qT} N(d_1) \in [0, 1]` }
    ],
    mechanics: [
      'The buyer pays a premium today to the seller.',
      'At expiry, if the underlying is above the strike, the buyer exercises and receives \\(S_T - K\\) (cash) or buys the shares at K (physical).',
      'If the underlying is below the strike, the option expires worthless and the buyer loses the premium.',
      'Before expiry the option is worth intrinsic value plus time value, which decays as expiry approaches.'
    ],
    scenarios: {
      bull: { underlying: '+30%', return: '+20.6 (net of 9.4 premium)', description: 'The call pays 30, minus the premium paid.' },
      base: { underlying: '+5%', return: '−4.4', description: 'In the money but not enough to recover the premium. Break-even is K + premium ≈ 109.4.' },
      bear: { underlying: '−20%', return: '−9.4', description: 'Expires worthless; loss limited to the premium.' }
    },
    sp_usage: 'The upside engine of capital-protected notes: zero-coupon bond + call. The participation rate is the option budget divided by the call price.',
    risks: ['Loss of the full premium if the underlying ends below the strike', 'Time decay (theta) erodes value every day', 'Falls in implied volatility reduce the option value'],
    faq: [
      { q: 'Why does a call gain value when volatility rises?', a: 'The buyer benefits from large rises but cannot lose more than the premium on falls. More volatility means more chance of a large favourable move.' },
      { q: 'What is the break-even?', a: 'Strike plus premium paid. Above it, the position is profitable at expiry.' }
    ],
    chart: { kind: 'option', legs: [{ type: 'call', K: 100, qty: 1 }] }
  },
  {
    id: 'put',
    name: 'Put Option',
    family: 'vanilla',
    tag: 'European',
    short_pitch: 'The right, not the obligation, to sell the underlying at a fixed strike. Insurance against a fall.',
    complexity: 1,
    view: 'Bearish / hedge',
    key_terms: { strike: 'K = 100', premium: 'Paid upfront by the buyer', max_loss: 'Premium paid', max_gain: 'Strike − premium', exercise: 'European (at expiry)' },
    formulas: [
      { label: 'Payoff at expiry', tex: String.raw`\text{Payoff} = \max(K - S_T,\ 0)` },
      { label: 'Black-Scholes price', tex: String.raw`P = K e^{-rT} N(-d_2) - S_0 e^{-qT} N(-d_1)` },
      { label: 'Put-call parity', tex: String.raw`C - P = S_0 e^{-qT} - K e^{-rT}` },
      { label: 'Delta', tex: String.raw`\Delta_P = e^{-qT}\left(N(d_1) - 1\right) \in [-1, 0]` }
    ],
    mechanics: [
      'The buyer pays a premium for the right to sell at the strike.',
      'At expiry, if the underlying is below the strike, the buyer receives \\(K - S_T\\).',
      'If the underlying is above the strike, the put expires worthless.',
      'Combined with a long stock position, it caps the loss at the strike (protective put).'
    ],
    scenarios: {
      bull: { underlying: '+20%', return: '−6.5', description: 'Put expires worthless; loss limited to the premium.' },
      base: { underlying: '−5%', return: '−1.5', description: 'In the money but below break-even (K − premium ≈ 93.5).' },
      bear: { underlying: '−30%', return: '+23.5', description: 'The put pays 30 minus the premium.' }
    },
    sp_usage: 'Investors in reverse convertibles and autocalls are SHORT a put (usually a barrier put): the premium received funds their coupon, and they bear the loss if the market falls.',
    risks: ['Loss of the premium if the market does not fall', 'Time decay', 'Protection is expensive when implied volatility is high (skew)'],
    faq: [
      { q: 'Why are equity puts usually more expensive than calls with the same distance from spot?', a: 'Volatility skew: investors pay up for crash protection, so low-strike options trade at a higher implied volatility.' },
      { q: 'What does it mean to be short a put?', a: 'You received the premium and must buy the underlying at the strike if asked: you take the downside risk.' }
    ],
    chart: { kind: 'option', legs: [{ type: 'put', K: 100, qty: 1 }] }
  },
  {
    id: 'short-put',
    name: 'Short Put',
    family: 'vanilla',
    tag: 'Income',
    short_pitch: 'Sell a put to collect the premium: the risk at the heart of most yield-enhancement structured products.',
    complexity: 2,
    view: 'Neutral to bullish',
    key_terms: { strike: 'K = 100', premium: 'Received upfront', max_gain: 'Premium received', max_loss: 'Strike − premium', exposure: 'Long the underlying below K' },
    formulas: [
      { label: 'P&L at expiry', tex: String.raw`\text{P\&L} = P_0 - \max(K - S_T,\ 0)` },
      { label: 'Reverse convertible decomposition', tex: String.raw`\text{RC} = \text{Bond} + \text{Coupon} - \text{Put}(K)` }
    ],
    mechanics: [
      'The seller receives the premium today.',
      'If the underlying ends above the strike, the premium is kept in full.',
      'If it ends below, the seller pays \\(K - S_T\\) (or must buy the shares at K).',
      'The seller is short volatility: earns time decay but loses on large falls.'
    ],
    scenarios: {
      bull: { underlying: '+15%', return: '+6.5', description: 'Put expires worthless, premium kept.' },
      base: { underlying: '0%', return: '+6.5', description: 'At the strike the premium is kept in full.' },
      bear: { underlying: '−30%', return: '−23.5', description: 'Loss like a share holder, softened by the premium.' }
    },
    sp_usage: 'Reverse convertibles = bond + short put. Autocalls and Phoenix notes = bond + short down-and-in put + digital coupons. The higher the put premium, the higher the coupon.',
    risks: ['Large losses in a market crash', 'Asymmetric: limited gain, large potential loss', 'Margin calls for listed short positions'],
    faq: [{ q: 'Why does a short put feel like owning the stock?', a: 'Below the strike, every point the market falls costs one point, exactly like holding the share. Above it, gains are capped at the premium.' }],
    chart: { kind: 'option', legs: [{ type: 'put', K: 100, qty: -1 }] }
  },

  // ==========================================================
  // OPTION STRATEGIES
  // ==========================================================
  {
    id: 'covered-call',
    name: 'Covered Call',
    family: 'strategy',
    tag: 'Income',
    short_pitch: 'Hold the stock and sell an out-of-the-money call to earn income, giving up upside above the strike.',
    complexity: 1,
    view: 'Mildly bullish',
    key_terms: { legs: 'Long stock + short 110 call', max_gain: '(110 − 100) + premium', max_loss: 'Stock to zero, cushioned by premium', equivalent: 'Short put (put-call parity)' },
    formulas: [
      { label: 'P&L at expiry', tex: String.raw`\text{P\&L} = (S_T - S_0) - \max(S_T - K,\ 0) + C_0` },
      { label: 'Equivalence', tex: String.raw`S - C(K) = K e^{-rT} - P(K)` }
    ],
    mechanics: ['Buy (or already hold) the stock.', 'Sell a call struck above the current price and collect the premium.', 'If the stock ends above the strike, it is called away at the strike: upside capped.', 'Below the strike, you keep the stock and the premium cushions losses.'],
    scenarios: {
      bull: { underlying: '+25%', return: '+15.3', description: 'Capped at the strike: +10 plus premium.' },
      base: { underlying: '+3%', return: '+8.3', description: 'Stock gain plus full premium.' },
      bear: { underlying: '−20%', return: '−14.7', description: 'Stock loss reduced by the premium.' }
    },
    sp_usage: 'Same economics as a reverse convertible: income in exchange for capping the upside and keeping the downside.',
    risks: ['Full downside of the stock', 'Opportunity cost in strong rallies'],
    faq: [{ q: 'Is a covered call low risk?', a: 'No: it keeps almost all of the stock downside. It only trades upside for income.' }],
    chart: { kind: 'option', legs: [{ type: 'stock', qty: 1 }, { type: 'call', K: 110, qty: -1 }] }
  },
  {
    id: 'protective-put',
    name: 'Protective Put',
    family: 'strategy',
    tag: 'Hedging',
    short_pitch: 'Hold the stock and buy a put: keep the upside, insure against a fall below the strike.',
    complexity: 1,
    view: 'Bullish with insurance',
    key_terms: { legs: 'Long stock + long 90 put', max_gain: 'Unlimited', max_loss: '(100 − 90) + premium', equivalent: 'Long call + cash' },
    formulas: [
      { label: 'P&L at expiry', tex: String.raw`\text{P\&L} = (S_T - S_0) + \max(K - S_T,\ 0) - P_0` },
      { label: 'Equivalence', tex: String.raw`S + P(K) = C(K) + K e^{-rT}` }
    ],
    mechanics: ['Hold the stock.', 'Buy a put struck below the current price.', 'Below the strike, the put offsets further losses.', 'Above, you keep the stock upside minus the premium.'],
    scenarios: {
      bull: { underlying: '+20%', return: '+17.2', description: 'Upside minus the insurance premium.' },
      base: { underlying: '0%', return: '−2.8', description: 'Cost of the insurance.' },
      bear: { underlying: '−40%', return: '−12.8', description: 'Loss capped at 10 plus premium.' }
    },
    sp_usage: 'The same idea as a capital-protected note: a floor on losses plus upside participation, paid for with the option premium.',
    risks: ['Premium drag if the market does not fall', 'Protection only below the strike'],
    faq: [{ q: 'Why choose a 90 strike instead of 100?', a: 'A lower strike is cheaper, like a higher insurance deductible.' }],
    chart: { kind: 'option', legs: [{ type: 'stock', qty: 1 }, { type: 'put', K: 90, qty: 1 }] }
  },
  {
    id: 'bull-call-spread',
    name: 'Bull Call Spread',
    family: 'strategy',
    tag: 'Directional',
    short_pitch: 'Buy a call and sell a higher-strike call: cheaper bullish exposure, with gains capped.',
    complexity: 2,
    view: 'Moderately bullish',
    key_terms: { legs: 'Long 100 call + short 120 call', max_gain: '20 − net premium', max_loss: 'Net premium', cost: 'Lower than a call alone' },
    formulas: [
      { label: 'Payoff at expiry', tex: String.raw`\min\left(\max(S_T - K_1, 0),\ K_2 - K_1\right)` },
      { label: 'Digital replication', tex: String.raw`\text{Digital}(K) \approx \frac{C(K - \varepsilon) - C(K + \varepsilon)}{2\varepsilon}` }
    ],
    mechanics: ['Buy the 100 call.', 'Sell the 120 call to reduce the cost.', 'Gain grows between 100 and 120, then is flat.', 'Maximum loss is the net premium.'],
    scenarios: {
      bull: { underlying: '+30%', return: '+13.4', description: 'Maximum gain, capped at 120.' },
      base: { underlying: '+10%', return: '+3.4', description: 'Partial gain.' },
      bear: { underlying: '−10%', return: '−6.6', description: 'Loss of the net premium.' }
    },
    sp_usage: 'Capped participation notes. Very tight call spreads are also how banks hedge the digital coupons of autocalls.',
    risks: ['Capped upside', 'Net premium lost if the market falls'],
    faq: [{ q: 'Why use a spread rather than a call?', a: 'It costs less. You give up gains above the upper strike, which you may judge unlikely.' }],
    chart: { kind: 'option', legs: [{ type: 'call', K: 100, qty: 1 }, { type: 'call', K: 120, qty: -1 }] }
  },
  {
    id: 'bear-put-spread',
    name: 'Bear Put Spread',
    family: 'strategy',
    tag: 'Directional',
    short_pitch: 'Buy a put and sell a lower-strike put: cheaper protection against a moderate fall.',
    complexity: 2,
    view: 'Moderately bearish',
    key_terms: { legs: 'Long 100 put + short 80 put', max_gain: '20 − net premium', max_loss: 'Net premium' },
    formulas: [{ label: 'Payoff at expiry', tex: String.raw`\min\left(\max(K_2 - S_T, 0),\ K_2 - K_1\right)` }],
    mechanics: ['Buy the 100 put.', 'Sell the 80 put to finance part of it.', 'Gains between 100 and 80, then capped.'],
    scenarios: {
      bull: { underlying: '+10%', return: '−5.6', description: 'Loss of the net premium.' },
      base: { underlying: '−10%', return: '+4.4', description: 'Partial gain.' },
      bear: { underlying: '−30%', return: '+14.4', description: 'Maximum gain.' }
    },
    sp_usage: 'Bearish notes and buffer structures that protect a first slice of losses.',
    risks: ['No protection below the lower strike', 'Premium lost if market rises'],
    faq: [{ q: 'When is it better than a put?', a: 'When you expect a moderate fall and want to pay less for the view.' }],
    chart: { kind: 'option', legs: [{ type: 'put', K: 100, qty: 1 }, { type: 'put', K: 80, qty: -1 }] }
  },
  {
    id: 'straddle',
    name: 'Long Straddle',
    family: 'strategy',
    tag: 'Volatility',
    short_pitch: 'Buy a call and a put at the same strike: profit from a big move in either direction.',
    complexity: 2,
    view: 'Long volatility',
    key_terms: { legs: 'Long 100 call + long 100 put', max_gain: 'Unlimited', max_loss: 'Both premiums', vega: 'Strongly positive' },
    formulas: [
      { label: 'Payoff at expiry', tex: String.raw`|S_T - K|` },
      { label: 'ATM straddle approximation', tex: String.raw`C + P \approx 0.8\, \sigma \sqrt{T}\, S_0` }
    ],
    mechanics: ['Buy an ATM call and an ATM put.', 'Any large move up or down pays off.', 'If the market stays near the strike, both premiums are lost.', 'Long gamma and long vega: benefits from realised and implied volatility rising.'],
    scenarios: {
      bull: { underlying: '+30%', return: '+14.1', description: 'Call pays off.' },
      base: { underlying: '0%', return: '−15.9', description: 'Maximum loss: both premiums.' },
      bear: { underlying: '−30%', return: '+14.1', description: 'Put pays off.' }
    },
    sp_usage: 'Absolute-performance products (like Orion) are long volatility in a similar way: they pay on the size of the move, not the direction.',
    risks: ['Expensive: two premiums', 'Strong time decay'],
    faq: [{ q: 'What is the break-even?', a: 'Strike ± total premium: the market must move more than about 16% here.' }],
    chart: { kind: 'option', legs: [{ type: 'call', K: 100, qty: 1 }, { type: 'put', K: 100, qty: 1 }] }
  },
  {
    id: 'strangle',
    name: 'Long Strangle',
    family: 'strategy',
    tag: 'Volatility',
    short_pitch: 'Buy an OTM put and an OTM call: a cheaper volatility bet that needs a bigger move.',
    complexity: 2,
    view: 'Long volatility',
    key_terms: { legs: 'Long 90 put + long 110 call', max_gain: 'Unlimited', max_loss: 'Both premiums' },
    formulas: [{ label: 'Payoff at expiry', tex: String.raw`\max(K_1 - S_T, 0) + \max(S_T - K_2, 0)` }],
    mechanics: ['Buy a put below spot and a call above spot.', 'Zero payoff between the strikes.', 'Profitable if the market moves beyond the strikes by more than the premium.'],
    scenarios: {
      bull: { underlying: '+30%', return: '+11.9', description: 'Call pays 20 minus premiums.' },
      base: { underlying: '0%', return: '−8.1', description: 'Both expire worthless.' },
      bear: { underlying: '−30%', return: '+11.9', description: 'Put pays 20 minus premiums.' }
    },
    sp_usage: 'Building block for range and volatility views; selling strangles is a classic short-volatility income trade.',
    risks: ['Needs a large move', 'Time decay'],
    faq: [{ q: 'Straddle or strangle?', a: 'A strangle is cheaper but needs a larger move to pay off.' }],
    chart: { kind: 'option', legs: [{ type: 'put', K: 90, qty: 1 }, { type: 'call', K: 110, qty: 1 }] }
  },
  {
    id: 'short-straddle',
    name: 'Short Straddle',
    family: 'strategy',
    tag: 'Volatility',
    short_pitch: 'Sell a call and a put at the same strike: earn both premiums if the market stays still.',
    complexity: 3,
    view: 'Short volatility',
    key_terms: { legs: 'Short 100 call + short 100 put', max_gain: 'Both premiums', max_loss: 'Unlimited' },
    formulas: [{ label: 'P&L at expiry', tex: String.raw`C_0 + P_0 - |S_T - K|` }],
    mechanics: ['Sell an ATM call and put.', 'Keep both premiums if the market ends at the strike.', 'Losses grow with any large move.'],
    scenarios: {
      bull: { underlying: '+30%', return: '−14.1', description: 'Loss on the call.' },
      base: { underlying: '0%', return: '+15.9', description: 'Maximum gain.' },
      bear: { underlying: '−30%', return: '−14.1', description: 'Loss on the put.' }
    },
    sp_usage: 'Range-bound income products sell volatility in a comparable way.',
    risks: ['Unlimited loss', 'Short gamma: hedging losses in volatile markets'],
    faq: [{ q: 'Who sells straddles?', a: 'Volatility sellers who believe implied volatility is higher than the volatility that will actually be realised.' }],
    chart: { kind: 'option', legs: [{ type: 'call', K: 100, qty: -1 }, { type: 'put', K: 100, qty: -1 }] }
  },
  {
    id: 'butterfly',
    name: 'Call Butterfly',
    family: 'strategy',
    tag: 'Volatility',
    short_pitch: 'Bet that the market finishes close to a target level, with a small, limited cost.',
    complexity: 3,
    view: 'Range-bound',
    key_terms: { legs: 'Long 90 call, short 2 × 100 calls, long 110 call', max_gain: '10 − net premium (at 100)', max_loss: 'Net premium' },
    formulas: [
      { label: 'Payoff at expiry', tex: String.raw`\max(S_T - K_1, 0) - 2\max(S_T - K_2, 0) + \max(S_T - K_3, 0)` },
      { label: 'Link to risk-neutral density', tex: String.raw`\frac{\partial^2 C}{\partial K^2} = e^{-rT} f_{\mathbb{Q}}(K)` }
    ],
    mechanics: ['Buy the 90 call, sell two 100 calls, buy the 110 call.', 'Payoff peaks at 100 and is zero outside 90-110.', 'Cheap, limited-risk short volatility position.'],
    scenarios: {
      bull: { underlying: '+20%', return: '−1.9', description: 'Outside the wings: lose the net premium.' },
      base: { underlying: '0%', return: '+8.1', description: 'Maximum payoff at the middle strike.' },
      bear: { underlying: '−20%', return: '−1.9', description: 'Lose the net premium.' }
    },
    sp_usage: 'Butterflies reveal the market-implied probability distribution; they are used to price and hedge digital and range features.',
    risks: ['Low probability of maximum gain', 'Four legs: transaction costs'],
    faq: [{ q: 'Why is the butterfly linked to probabilities?', a: 'A very narrow butterfly pays only if the market ends at one level, so its price is (discounted) the probability of ending there.' }],
    chart: { kind: 'option', legs: [{ type: 'call', K: 90, qty: 1 }, { type: 'call', K: 100, qty: -2 }, { type: 'call', K: 110, qty: 1 }] }
  },
  {
    id: 'collar',
    name: 'Collar',
    family: 'strategy',
    tag: 'Hedging',
    short_pitch: 'Protect a stock with a put financed by selling a call: outcome bounded in a range.',
    complexity: 2,
    view: 'Protect a holding at low cost',
    key_terms: { legs: 'Long stock + long 90 put + short 112 call', cost: 'Close to zero', range: 'Approx. 90 to 112' },
    formulas: [{ label: 'Value at expiry', tex: String.raw`\min\left(\max(S_T, K_{\text{put}}),\ K_{\text{call}}\right)` }],
    mechanics: ['Hold the stock.', 'Buy a 90 put for protection.', 'Sell a 112 call to pay for it ("zero-cost collar" when premiums match).'],
    scenarios: {
      bull: { underlying: '+30%', return: '+13.9', description: 'Capped by the short call (12 + net premium).' },
      base: { underlying: '+5%', return: '+6.9', description: 'Moves with the stock.' },
      bear: { underlying: '−30%', return: '−8.1', description: 'Floored by the put.' }
    },
    sp_usage: 'Corporate and wealth hedging of concentrated positions; the economics of capped capital-protected notes.',
    risks: ['Upside capped', 'Protection only below the put strike'],
    faq: [{ q: 'Is a zero-cost collar free?', a: 'No premium is paid, but you give up the upside above the call strike.' }],
    chart: { kind: 'option', legs: [{ type: 'stock', qty: 1 }, { type: 'put', K: 90, qty: 1 }, { type: 'call', K: 112, qty: -1 }] }
  },
  {
    id: 'risk-reversal',
    name: 'Risk Reversal',
    family: 'strategy',
    tag: 'Directional',
    short_pitch: 'Sell an OTM put to finance an OTM call: low-cost bullish exposure.',
    complexity: 2,
    view: 'Bullish, low cost',
    key_terms: { legs: 'Short 90 put + long 110 call', max_gain: 'Unlimited', max_loss: '90 − net premium', skew: 'Its price measures the volatility skew' },
    formulas: [
      { label: 'Payoff at expiry', tex: String.raw`\max(S_T - K_2, 0) - \max(K_1 - S_T, 0)` },
      { label: 'Skew measure (25-delta)', tex: String.raw`RR_{25} = \sigma_{25\Delta\,\text{call}} - \sigma_{25\Delta\,\text{put}}` }
    ],
    mechanics: ['Sell a 90 put, buy a 110 call.', 'Flat between the strikes.', 'Like owning the stock outside the range.'],
    scenarios: {
      bull: { underlying: '+30%', return: '+17.5', description: 'Call pays 20, minus the small net cost (flat volatility, no skew).' },
      base: { underlying: '0%', return: '−2.5', description: 'Both expire worthless.' },
      bear: { underlying: '−30%', return: '−22.5', description: 'Short put loses 20.' }
    },
    sp_usage: 'The 25-delta risk reversal is the market quote for skew, a key driver of barrier and autocall pricing.',
    risks: ['Full downside below the put strike'],
    faq: [{ q: 'Why does it often cost nothing?', a: 'Equity skew makes the OTM put more expensive than the OTM call, so selling it can more than fund the call.' }],
    chart: { kind: 'option', legs: [{ type: 'put', K: 90, qty: -1 }, { type: 'call', K: 110, qty: 1 }] }
  },

  // ==========================================================
  // EXOTIC OPTIONS
  // ==========================================================
  {
    id: 'down-and-in-put',
    name: 'Down-and-In Put',
    family: 'exotic',
    tag: 'Barrier',
    short_pitch: 'A put that only comes to life if the underlying touches a lower barrier. The risk investors sell in autocalls.',
    complexity: 3,
    view: 'Sold by investors to fund coupons',
    key_terms: { strike: '100', barrier: '70 (continuous)', activation: 'Knock-in if S ≤ 70', price: 'Cheaper than the vanilla put' },
    formulas: [
      { label: 'Payoff', tex: String.raw`\text{Payoff} = \max(K - S_T, 0)\cdot \mathbb{1}_{\{\min_{t \le T} S_t \le B\}}` },
      { label: 'In-out parity', tex: String.raw`P_{\text{DI}} + P_{\text{DO}} = P_{\text{vanilla}}` }
    ],
    mechanics: ['The barrier is monitored during the life (daily close or continuously).', 'If the underlying never touches 70, the option expires worthless whatever the final level.', 'If it touches 70, it becomes a normal 100-strike put.', 'With a European barrier, only the final level is compared to the barrier.'],
    scenarios: {
      bull: { underlying: 'Ends +10%, low 85', return: '0', description: 'Barrier never touched: worthless.' },
      base: { underlying: 'Ends −20%, low 80', return: '0', description: 'Below strike but barrier not touched: still worthless.' },
      bear: { underlying: 'Ends −35%, low 60', return: '35', description: 'Barrier touched: pays like a vanilla put.' }
    },
    sp_usage: 'Every autocall, Phoenix and barrier reverse convertible contains a short down-and-in put: it is the "capital at risk below 60/70%" clause.',
    risks: ['For the seller: gap risk, large losses once knocked in', 'Hedging is difficult near the barrier'],
    faq: [{ q: 'Why does a European barrier favour the investor?', a: 'Only the final level counts. A temporary dip below the barrier does not activate the put.' }],
    chart: {
      kind: 'exotic', T: 1,
      lines: [
        { label: 'Barrier never touched', f: s => (s > 70 ? 0 : null) },
        { label: 'Barrier touched', f: s => Math.max(100 - s, 0), alt: true }
      ],
      vlines: [{ x: 70, label: 'Barrier 70' }, { x: 100, label: 'Strike' }],
      mc: { payoff: p => (Math.min(...p) <= 70 ? Math.max(100 - p[p.length - 1], 0) : 0), compare: { label: 'Vanilla put', payoff: p => Math.max(100 - p[p.length - 1], 0) } },
      paths: { hlines: [{ y: 70, label: 'Barrier' }, { y: 100, label: 'Strike' }], outcome: p => (Math.min(...p) <= 70 ? `Knocked in → pays ${Math.max(100 - p[p.length - 1], 0).toFixed(1)}` : 'Not knocked in → 0') }
    }
  },
  {
    id: 'down-and-out-put',
    name: 'Down-and-Out Put',
    family: 'exotic',
    tag: 'Barrier',
    short_pitch: 'A put that disappears if the underlying falls too far. Cheap protection against a moderate decline.',
    complexity: 3,
    view: 'Moderately bearish',
    key_terms: { strike: '100', barrier: '80', knock_out: 'If S ≤ 80 the put is cancelled' },
    formulas: [{ label: 'Payoff', tex: String.raw`\max(K - S_T, 0)\cdot \mathbb{1}_{\{\min_{t \le T} S_t > B\}}` }],
    mechanics: ['Works like a put as long as the underlying stays above 80.', 'Touching 80 cancels it, even if the market recovers.', 'Maximum payoff is just above the barrier (about 20).'],
    scenarios: {
      bull: { underlying: '+10%', return: '0', description: 'Out of the money.' },
      base: { underlying: '−15%, low 85', return: '15', description: 'Pays like a put.' },
      bear: { underlying: '−30%', return: '0', description: 'Knocked out: protection lost in a crash.' }
    },
    sp_usage: 'Lowers the cost of protection in bearish notes; the investor accepts losing it in a crash.',
    risks: ['Protection vanishes exactly when the fall is large'],
    faq: [{ q: 'Who uses it?', a: 'Hedgers who expect a limited decline and want cheaper protection than a vanilla put.' }],
    chart: {
      kind: 'exotic', T: 1,
      lines: [
        { label: 'Barrier never touched', f: s => (s > 80 ? Math.max(100 - s, 0) : null) },
        { label: 'Barrier touched', f: () => 0, alt: true }
      ],
      vlines: [{ x: 80, label: 'Barrier 80' }],
      mc: { payoff: p => (Math.min(...p) > 80 ? Math.max(100 - p[p.length - 1], 0) : 0), compare: { label: 'Vanilla put', payoff: p => Math.max(100 - p[p.length - 1], 0) } },
      paths: { hlines: [{ y: 80, label: 'Barrier' }, { y: 100, label: 'Strike' }], outcome: p => (Math.min(...p) <= 80 ? 'Knocked out → 0' : `Alive → pays ${Math.max(100 - p[p.length - 1], 0).toFixed(1)}`) }
    }
  },
  {
    id: 'up-and-out-call',
    name: 'Up-and-Out Call',
    family: 'exotic',
    tag: 'Barrier',
    short_pitch: 'A call that is cancelled if the underlying rises above a barrier, often with a rebate. The "shark fin".',
    complexity: 3,
    view: 'Moderately bullish',
    key_terms: { strike: '100', barrier: '130', rebate: '5 if knocked out', participation: 'Up to +30%' },
    formulas: [{ label: 'Payoff', tex: String.raw`\max(S_T - K, 0)\cdot \mathbb{1}_{\{\max_{t \le T} S_t < B\}} + R\cdot \mathbb{1}_{\{\max_{t \le T} S_t \ge B\}}` }],
    mechanics: ['Participates in the rise as long as the underlying stays below 130.', 'Touching 130 cancels the call and pays a fixed rebate.', 'Much cheaper than a vanilla call, so a note can offer higher participation.'],
    scenarios: {
      bull: { underlying: '+40% (touched 130)', return: '5', description: 'Knocked out: only the rebate.' },
      base: { underlying: '+20%, high 125', return: '20', description: 'Full participation.' },
      bear: { underlying: '−10%', return: '0', description: 'Out of the money.' }
    },
    sp_usage: 'Shark-fin capital-protected notes: 100% protection + participation up to a barrier, then a fixed coupon.',
    risks: ['Upside disappears in a strong rally', 'Discontinuous payoff around the barrier'],
    faq: [{ q: 'Why is it called a shark fin?', a: 'The payoff rises then drops sharply at the barrier, like a fin.' }],
    chart: {
      kind: 'exotic', T: 1,
      lines: [
        { label: 'Barrier never touched', f: s => (s < 130 ? Math.max(s - 100, 0) : null) },
        { label: 'Barrier touched (rebate)', f: () => 5, alt: true }
      ],
      vlines: [{ x: 130, label: 'Barrier 130' }],
      mc: { payoff: p => (Math.max(...p) >= 130 ? 5 : Math.max(p[p.length - 1] - 100, 0)), compare: { label: 'Vanilla call', payoff: p => Math.max(p[p.length - 1] - 100, 0) } },
      paths: { hlines: [{ y: 130, label: 'Barrier' }, { y: 100, label: 'Strike' }], outcome: p => (Math.max(...p) >= 130 ? 'Knocked out → rebate 5' : `Alive → pays ${Math.max(p[p.length - 1] - 100, 0).toFixed(1)}`) }
    }
  },
  {
    id: 'up-and-in-call',
    name: 'Up-and-In Call',
    family: 'exotic',
    tag: 'Barrier',
    short_pitch: 'A call that only activates if the underlying first rallies to a barrier. A cheap bet on a strong rise.',
    complexity: 3,
    view: 'Strongly bullish',
    key_terms: { strike: '100', barrier: '120', activation: 'If S ≥ 120' },
    formulas: [
      { label: 'Payoff', tex: String.raw`\max(S_T - K, 0)\cdot \mathbb{1}_{\{\max_{t \le T} S_t \ge B\}}` },
      { label: 'In-out parity', tex: String.raw`C_{\text{UI}} + C_{\text{UO}} = C_{\text{vanilla}}` }
    ],
    mechanics: ['Nothing happens unless the underlying touches 120.', 'Once touched, it is a standard 100-strike call.', 'If the market reaches 120 then falls back, the call can still finish in the money.'],
    scenarios: {
      bull: { underlying: '+30%', return: '30', description: 'Activated and in the money.' },
      base: { underlying: '+15%, high 118', return: '0', description: 'Never activated.' },
      bear: { underlying: '−10%', return: '0', description: 'Worthless.' }
    },
    sp_usage: 'Lowers the cost of upside in bullish notes.',
    risks: ['Moderate rallies pay nothing'],
    faq: [{ q: 'Is it much cheaper than a call?', a: 'Only somewhat: most paths that end well above 100 also touch 120, so it keeps most of the call value.' }],
    chart: {
      kind: 'exotic', T: 1,
      lines: [
        { label: 'Barrier never touched', f: s => (s < 120 ? 0 : null) },
        { label: 'Barrier touched', f: s => Math.max(s - 100, 0), alt: true }
      ],
      vlines: [{ x: 120, label: 'Barrier 120' }],
      mc: { payoff: p => (Math.max(...p) >= 120 ? Math.max(p[p.length - 1] - 100, 0) : 0), compare: { label: 'Vanilla call', payoff: p => Math.max(p[p.length - 1] - 100, 0) } },
      paths: { hlines: [{ y: 120, label: 'Barrier' }, { y: 100, label: 'Strike' }], outcome: p => (Math.max(...p) >= 120 ? `Knocked in → pays ${Math.max(p[p.length - 1] - 100, 0).toFixed(1)}` : 'Not activated → 0') }
    }
  },
  {
    id: 'digital-call',
    name: 'Digital Call (Cash-or-Nothing)',
    family: 'exotic',
    tag: 'Digital',
    short_pitch: 'Pays a fixed amount if the underlying ends above the strike, nothing otherwise. The building block of conditional coupons.',
    complexity: 2,
    view: 'Bullish, fixed payout',
    key_terms: { strike: '100', payout: '10 if S_T > 100', price: 'Discounted probability × payout' },
    formulas: [
      { label: 'Payoff', tex: String.raw`Q\cdot \mathbb{1}_{\{S_T > K\}}` },
      { label: 'Black-Scholes price', tex: String.raw`D = Q\, e^{-rT} N(d_2)` },
      { label: 'Call-spread replication', tex: String.raw`D \approx \frac{Q}{\varepsilon}\left[C(K - \varepsilon) - C(K)\right]` }
    ],
    mechanics: ['Observe the underlying at expiry.', 'Above the strike: pay a fixed amount (here 10).', 'Below: pay nothing.', 'The value jumps at the strike, so delta spikes near expiry.'],
    scenarios: {
      bull: { underlying: '+30%', return: '10', description: 'Fixed payout, no more.' },
      base: { underlying: '+1%', return: '10', description: 'Same payout just above the strike.' },
      bear: { underlying: '−1%', return: '0', description: 'Nothing just below the strike.' }
    },
    sp_usage: 'Autocall and Phoenix coupons ("8% paid if the index is above 70%") are strips of digital options, one per observation date.',
    risks: ['Pin risk around the strike for the hedger', 'All-or-nothing outcome'],
    faq: [{ q: 'Why do banks over-hedge digitals with call spreads?', a: 'A pure digital has an infinite delta at the strike on expiry. A slightly wider call spread is easier to hedge and slightly conservative.' }],
    chart: {
      kind: 'exotic', T: 1,
      lines: [{ label: 'Payoff', f: s => (s > 100 ? 10 : 0) }],
      vlines: [{ x: 100, label: 'Strike' }],
      mc: { payoff: p => (p[p.length - 1] > 100 ? 10 : 0), compare: { label: '10 × probability (undiscounted)', payoff: p => (p[p.length - 1] > 100 ? 10 : 0), undiscounted: true } },
      paths: { hlines: [{ y: 100, label: 'Strike' }], outcome: p => (p[p.length - 1] > 100 ? 'Above strike → 10' : 'Below strike → 0') }
    }
  },
  {
    id: 'digital-put',
    name: 'Digital Put',
    family: 'exotic',
    tag: 'Digital',
    short_pitch: 'Pays a fixed amount if the underlying ends below the strike.',
    complexity: 2,
    view: 'Bearish, fixed payout',
    key_terms: { strike: '100', payout: '10 if S_T < 100' },
    formulas: [
      { label: 'Payoff', tex: String.raw`Q\cdot \mathbb{1}_{\{S_T < K\}}` },
      { label: 'Price', tex: String.raw`D_P = Q\, e^{-rT} N(-d_2)` },
      { label: 'Parity', tex: String.raw`D_C + D_P = Q\, e^{-rT}` }
    ],
    mechanics: ['Observe at expiry.', 'Below the strike: fixed payout.', 'Above: nothing.'],
    scenarios: {
      bull: { underlying: '+10%', return: '0', description: 'Above strike.' },
      base: { underlying: '−2%', return: '10', description: 'Fixed payout.' },
      bear: { underlying: '−40%', return: '10', description: 'Same payout regardless of the size of the fall.' }
    },
    sp_usage: 'Bearish digital notes; a digital call + digital put at the same strike is a zero-coupon bond.',
    risks: ['All-or-nothing'],
    faq: [{ q: 'Why is digital call + digital put a bond?', a: 'Exactly one of them pays Q at expiry, in every scenario.' }],
    chart: {
      kind: 'exotic', T: 1,
      lines: [{ label: 'Payoff', f: s => (s < 100 ? 10 : 0) }],
      vlines: [{ x: 100, label: 'Strike' }],
      mc: { payoff: p => (p[p.length - 1] < 100 ? 10 : 0) },
      paths: { hlines: [{ y: 100, label: 'Strike' }], outcome: p => (p[p.length - 1] < 100 ? 'Below strike → 10' : 'Above strike → 0') }
    }
  },
  {
    id: 'one-touch',
    name: 'One-Touch / No-Touch',
    family: 'exotic',
    tag: 'Digital',
    short_pitch: 'Pays a fixed amount if a level is touched at any time (one-touch), or never touched (no-touch).',
    complexity: 3,
    view: 'View on reaching a level',
    key_terms: { barrier: '120', payout: '10', monitoring: 'Continuous' },
    formulas: [
      { label: 'One-touch payoff', tex: String.raw`Q\cdot \mathbb{1}_{\{\max_{t \le T} S_t \ge B\}}` },
      { label: 'Relation', tex: String.raw`\text{OT} + \text{NT} = Q\, e^{-rT}` },
      { label: 'Rule of thumb (zero drift)', tex: String.raw`\mathbb{P}(\text{touch}) \approx 2\, \mathbb{P}(S_T \ge B)` }
    ],
    mechanics: ['Monitor the underlying throughout the life.', 'One-touch: pays as soon as (or at expiry if) the barrier is touched.', 'No-touch: pays only if the barrier is never touched.', 'Double no-touch: pays if the underlying stays inside a range.'],
    scenarios: {
      bull: { underlying: 'High 125', return: 'OT: 10 / NT: 0', description: 'Barrier reached.' },
      base: { underlying: 'High 115', return: 'OT: 0 / NT: 10', description: 'Barrier not reached.' },
      bear: { underlying: 'Falls', return: 'OT: 0 / NT: 10', description: 'Barrier not reached.' }
    },
    sp_usage: 'Widely used in FX notes; no-touch logic underlies range products.',
    risks: ['Sharp value changes near the barrier'],
    faq: [{ q: 'Why is touching about twice as likely as finishing above?', a: 'With no drift, a path that touches the barrier is as likely to end above as below it (reflection principle).' }],
    chart: {
      kind: 'exotic', T: 1, xLabel: 'Highest level reached during the life',
      lines: [
        { label: 'One-touch', f: m => (m >= 120 ? 10 : 0) },
        { label: 'No-touch', f: m => (m >= 120 ? 0 : 10), alt: true }
      ],
      xMin: 100, xMax: 160,
      vlines: [{ x: 120, label: 'Barrier 120' }],
      mc: { payoff: p => (Math.max(...p) >= 120 ? 10 : 0), compare: { label: 'Digital call at 120', payoff: p => (p[p.length - 1] >= 120 ? 10 : 0) } },
      paths: { hlines: [{ y: 120, label: 'Barrier' }], outcome: p => (Math.max(...p) >= 120 ? 'Touched → OT pays 10' : 'Not touched → NT pays 10') }
    }
  },
  {
    id: 'asian',
    name: 'Asian Option',
    family: 'exotic',
    tag: 'Path-dependent',
    short_pitch: 'Payoff based on the average price over the life rather than the final price. Cheaper and smoother.',
    complexity: 3,
    view: 'Bullish, less sensitive to the final date',
    key_terms: { strike: '100', averaging: 'Monthly closes', underlying_use: 'Commodities, notes with averaging out' },
    formulas: [
      { label: 'Arithmetic average call', tex: String.raw`\max\left(\bar{S} - K,\ 0\right), \qquad \bar{S} = \frac{1}{n}\sum_{i=1}^{n} S_{t_i}` },
      { label: 'Volatility of the average (continuous, geometric)', tex: String.raw`\sigma_{\bar{S}} \approx \frac{\sigma}{\sqrt{3}}` }
    ],
    mechanics: ['Record the underlying on each averaging date.', 'At expiry, compute the average.', 'Pay the call (or put) on that average.', 'A single spike or crash near expiry matters much less.'],
    scenarios: {
      bull: { underlying: 'Steady rise to +30%', return: '≈ +15', description: 'Average lags the final level.' },
      base: { underlying: 'Up then back to 100', return: '> 0', description: 'Average above 100 pays even though the final level is flat.' },
      bear: { underlying: 'Falls', return: '0', description: 'Average below strike.' }
    },
    sp_usage: 'Averaging-out clauses in capital-protected notes reduce the option cost and the risk of a bad final date.',
    risks: ['Gives up part of the upside in strong trends'],
    faq: [{ q: 'Why is it cheaper than a vanilla?', a: 'The average moves less than the final price, so its volatility is lower.' }],
    chart: {
      kind: 'exotic', T: 1, xLabel: 'Average level',
      lines: [{ label: 'Asian call payoff', f: a => Math.max(a - 100, 0) }],
      vlines: [{ x: 100, label: 'Strike' }],
      mc: { payoff: p => Math.max(avgMonthly(p) - 100, 0), compare: { label: 'Vanilla call', payoff: p => Math.max(p[p.length - 1] - 100, 0) } },
      paths: { series: 'average', hlines: [{ y: 100, label: 'Strike' }], outcome: p => `Average ${avgMonthly(p).toFixed(1)} → pays ${Math.max(avgMonthly(p) - 100, 0).toFixed(1)}` }
    }
  },
  {
    id: 'lookback',
    name: 'Lookback Option',
    family: 'exotic',
    tag: 'Path-dependent',
    short_pitch: 'Pays based on the best level reached during the life: "buy at the low, sell at the high".',
    complexity: 4,
    view: 'Volatility / timing insurance',
    key_terms: { type: 'Fixed-strike lookback call', strike: '100', reference: 'Maximum level reached' },
    formulas: [
      { label: 'Fixed-strike lookback call', tex: String.raw`\max\left(M_T - K,\ 0\right), \quad M_T = \max_{t \le T} S_t` },
      { label: 'Floating-strike lookback call', tex: String.raw`S_T - m_T, \quad m_T = \min_{t \le T} S_t` }
    ],
    mechanics: ['Track the highest level reached.', 'At expiry, pay the difference between that maximum and the strike.', 'Removes the timing risk of choosing when to sell.'],
    scenarios: {
      bull: { underlying: 'High 140, ends 110', return: '40', description: 'Pays on the peak, not the final level.' },
      base: { underlying: 'High 112, ends 95', return: '12', description: 'Still pays even though it ends below strike.' },
      bear: { underlying: 'Never above 100', return: '0', description: 'Nothing.' }
    },
    sp_usage: 'Lookback features in notes ("best of monthly closes") and "lock-in" or ratchet structures.',
    risks: ['Very expensive', 'Hard to hedge'],
    faq: [{ q: 'Why so expensive?', a: 'The maximum is always at least the final level, so it pays at least as much as a vanilla in every scenario.' }],
    chart: {
      kind: 'exotic', T: 1, xLabel: 'Maximum level reached',
      lines: [{ label: 'Lookback payoff', f: m => Math.max(m - 100, 0) }],
      xMin: 80, xMax: 180,
      mc: { payoff: p => Math.max(Math.max(...p) - 100, 0), compare: { label: 'Vanilla call', payoff: p => Math.max(p[p.length - 1] - 100, 0) } },
      paths: { series: 'max', hlines: [{ y: 100, label: 'Strike' }], outcome: p => `Max ${Math.max(...p).toFixed(1)} → pays ${Math.max(Math.max(...p) - 100, 0).toFixed(1)}` }
    }
  },
  {
    id: 'cliquet',
    name: 'Cliquet (Ratchet)',
    family: 'exotic',
    tag: 'Path-dependent',
    short_pitch: 'A chain of forward-starting options: each year\'s performance is locked in, with local caps and floors.',
    complexity: 4,
    view: 'Steady moderate rises',
    key_terms: { periods: '5 annual resets', local_cap: '+8% per year', local_floor: '0% per year', global_floor: '0%' },
    formulas: [
      { label: 'Period return', tex: String.raw`r_i = \frac{S_{t_i}}{S_{t_{i-1}}} - 1` },
      { label: 'Payoff', tex: String.raw`\max\left(\sum_{i=1}^{n} \min\left(\max(r_i, F_{\text{loc}}), C_{\text{loc}}\right),\ F_{\text{glob}}\right)` }
    ],
    mechanics: ['Each year the performance is measured from the previous reset level.', 'It is capped (+8%) and floored (0%) locally.', 'Yearly results are added together.', 'Bad years count as zero; the strike resets for the next year.'],
    scenarios: {
      bull: { underlying: '+8% every year', return: '+40%', description: 'Five capped years.' },
      base: { underlying: 'Alternating +6% / −6%', return: '+18%', description: 'Only positive years count.' },
      bear: { underlying: 'Falls every year', return: '0%', description: 'Floored at zero.' }
    },
    sp_usage: 'Capital-protected notes and insurance products; sensitive to forward volatility.',
    risks: ['Strong rallies are capped each year', 'Model risk on forward volatility'],
    faq: [{ q: 'What is a forward-start option?', a: 'An option whose strike is fixed at a future date (e.g. at-the-money in one year). A cliquet is a series of them.' }],
    chart: {
      kind: 'exotic', T: 5, steps: 52, xLabel: 'Yearly return of the underlying (%)', yLabel: 'Contribution to payoff (%)',
      xMin: -30, xMax: 30,
      lines: [{ label: 'Capped / floored yearly return', f: r => Math.min(Math.max(r, 0), 8) }],
      mc: { payoff: p => cliquetPayoff(p, 52), compare: { label: '5y vanilla call', payoff: p => Math.max(p[p.length - 1] - 100, 0) } },
      paths: { series: 'resets', resetEvery: 52, outcome: p => `Sum of capped years: ${cliquetPayoff(p, 52).toFixed(1)}%` }
    }
  },
  {
    id: 'worst-of-put',
    name: 'Worst-of Put',
    family: 'exotic',
    tag: 'Multi-asset',
    short_pitch: 'A put on the worst performer of a basket. Selling it pays a much higher premium.',
    complexity: 4,
    view: 'Sold by investors for higher coupons',
    key_terms: { basket: '3 stocks', strike: '100% of each initial', correlation: '0.5 in the simulation', risk: 'Depends on the single worst stock' },
    formulas: [
      { label: 'Worst performance', tex: String.raw`W_T = \min_{j = 1..n} \frac{S^{(j)}_T}{S^{(j)}_0}` },
      { label: 'Payoff', tex: String.raw`\max(1 - W_T,\ 0) \times 100` },
      { label: 'Correlated assets', tex: String.raw`dW^{(i)} dW^{(j)} = \rho_{ij}\, dt` }
    ],
    mechanics: ['Track each stock relative to its initial level.', 'At expiry take the worst performer.', 'The put pays on that worst performance.', 'Lower correlation → more chance that one stock collapses → higher value.'],
    scenarios: {
      bull: { underlying: '+20%, +15%, +5%', return: '0', description: 'All stocks above strike.' },
      base: { underlying: '+25%, +10%, −15%', return: '15', description: 'One laggard is enough.' },
      bear: { underlying: '−5%, −10%, −40%', return: '40', description: 'Paid on the worst.' }
    },
    sp_usage: 'Worst-of autocalls and reverse convertibles: the investor sells this put. Selling it on 3 stocks instead of 1 can nearly double the coupon.',
    risks: ['For investors short it: one bad stock causes the loss', 'Correlation risk'],
    faq: [{ q: 'Why is the investor "long correlation"?', a: 'If the stocks move together, it is less likely that one collapses alone, so the put they sold is worth less.' }],
    chart: {
      kind: 'exotic', T: 1, assets: 3, rho: 0.5, xLabel: 'Worst performance (% of initial)',
      lines: [{ label: 'Worst-of put payoff', f: w => Math.max(100 - w, 0) }],
      vlines: [{ x: 100, label: 'Strike' }],
      mc: { payoff: ps => Math.max(100 - Math.min(...ps.map(p => p[p.length - 1])), 0), compare: { label: 'Put on one stock', payoff: ps => Math.max(100 - ps[0][ps[0].length - 1], 0) } },
      paths: { multi: true, hlines: [{ y: 100, label: 'Strike' }], outcome: ps => { const w = Math.min(...ps.map(p => p[p.length - 1])); return `Worst ends at ${w.toFixed(1)} → pays ${Math.max(100 - w, 0).toFixed(1)}`; } }
    }
  },
  {
    id: 'best-of-call',
    name: 'Best-of Call',
    family: 'exotic',
    tag: 'Multi-asset',
    short_pitch: 'A call on the best performer of a basket: you don\'t need to pick the winner.',
    complexity: 4,
    view: 'Bullish without picking the winner',
    key_terms: { basket: '3 stocks', strike: '100% of each initial', correlation: '0.5' },
    formulas: [
      { label: 'Best performance', tex: String.raw`B_T = \max_{j = 1..n} \frac{S^{(j)}_T}{S^{(j)}_0}` },
      { label: 'Payoff', tex: String.raw`\max(B_T - 1,\ 0) \times 100` }
    ],
    mechanics: ['Track each stock.', 'At expiry take the best performer.', 'Pay the call on it.', 'Lower correlation → higher value.'],
    scenarios: {
      bull: { underlying: '+40%, +5%, −10%', return: '40', description: 'Paid on the best.' },
      base: { underlying: '+8%, +2%, −5%', return: '8', description: 'Moderate gain.' },
      bear: { underlying: 'All down', return: '0', description: 'Nothing.' }
    },
    sp_usage: 'Outperformance and rainbow notes; rainbow options weight assets by rank (e.g. 50% best, 30% second, 20% third).',
    risks: ['Expensive', 'Correlation risk'],
    faq: [{ q: 'How does it compare to a basket call?', a: 'It always pays at least as much as a call on the average, so it costs more.' }],
    chart: {
      kind: 'exotic', T: 1, assets: 3, rho: 0.5, xLabel: 'Best performance (% of initial)',
      lines: [{ label: 'Best-of call payoff', f: b => Math.max(b - 100, 0) }],
      vlines: [{ x: 100, label: 'Strike' }],
      mc: { payoff: ps => Math.max(Math.max(...ps.map(p => p[p.length - 1])) - 100, 0), compare: { label: 'Call on one stock', payoff: ps => Math.max(ps[0][ps[0].length - 1] - 100, 0) } },
      paths: { multi: true, hlines: [{ y: 100, label: 'Strike' }], outcome: ps => { const b = Math.max(...ps.map(p => p[p.length - 1])); return `Best ends at ${b.toFixed(1)} → pays ${Math.max(b - 100, 0).toFixed(1)}`; } }
    }
  },
  {
    id: 'quanto',
    name: 'Quanto Option',
    family: 'exotic',
    tag: 'Currency',
    short_pitch: 'Exposure to a foreign underlying, paid in your own currency at a fixed exchange rate.',
    complexity: 4,
    view: 'Foreign equity view without FX risk',
    key_terms: { underlying: 'S&P 500 (USD)', payout_currency: 'EUR', fx: 'Fixed at 1 USD = 1 EUR-equivalent point', driver: 'Correlation equity / FX' },
    formulas: [
      { label: 'Quanto payoff (in EUR)', tex: String.raw`N_{\text{EUR}} \cdot \max\left(\frac{S_T}{S_0} - 1,\ 0\right)` },
      { label: 'Quanto drift adjustment', tex: String.raw`\mu_{\text{quanto}} = r_{\text{EUR}} - q - \rho_{S,X}\, \sigma_S\, \sigma_X` },
      { label: 'Compo (non-quanto) payoff', tex: String.raw`\max(S_T - K, 0)\cdot X_T` }
    ],
    mechanics: ['The performance of the foreign index is computed in its own currency.', 'It is paid in EUR at a rate fixed at inception.', 'The investor has no FX exposure.', 'The price depends on the correlation between the index and the exchange rate.'],
    scenarios: {
      bull: { underlying: 'S&P +20%, USD −10%', return: 'Quanto +20% / Compo +8%', description: 'Quanto ignores the dollar fall.' },
      base: { underlying: 'S&P +10%, USD flat', return: '+10% both', description: 'Identical.' },
      bear: { underlying: 'S&P −10%', return: '0', description: 'Out of the money.' }
    },
    sp_usage: 'Most EUR notes on US or Asian indices are quanto: the payoff is in EUR, without FX risk.',
    risks: ['Correlation risk for the issuer, priced into terms'],
    faq: [{ q: 'Is the quanto feature free?', a: 'No. Its cost or benefit depends on rate differentials and the equity/FX correlation, and is built into the coupon or participation.' }],
    chart: {
      kind: 'exotic', T: 1, xLabel: 'Foreign index at maturity (% of initial)', yLabel: 'Payoff in EUR',
      lines: [
        { label: 'Quanto (FX fixed)', f: s => Math.max(s - 100, 0) },
        { label: 'Compo, USD −10%', f: s => Math.max(s - 100, 0) * 0.9, alt: true },
        { label: 'Compo, USD +10%', f: s => Math.max(s - 100, 0) * 1.1, alt2: true }
      ],
      vlines: [{ x: 100, label: 'Strike' }]
    }
  },
  {
    id: 'chooser',
    name: 'Chooser Option',
    family: 'exotic',
    tag: 'Other',
    short_pitch: 'At a choice date, the holder decides whether the option becomes a call or a put.',
    complexity: 3,
    view: 'Big move expected, direction unknown',
    key_terms: { strike: '100', choice_date: '6 months', expiry: '1 year' },
    formulas: [
      { label: 'Value at choice date', tex: String.raw`V_{t_c} = \max\left(C(S_{t_c}, K, T - t_c),\ P(S_{t_c}, K, T - t_c)\right)` },
      { label: 'Decomposition (no dividends)', tex: String.raw`\text{Chooser} = C(K, T) + P\!\left(K e^{-r(T - t_c)}, t_c\right)` }
    ],
    mechanics: ['Buy the option today.', 'On the choice date, pick call or put (rationally: whichever is worth more).', 'Then hold it as a normal option until expiry.'],
    scenarios: {
      bull: { underlying: 'Up at choice date, ends +20%', return: '20', description: 'Chose the call.' },
      base: { underlying: 'Down at choice, then recovers', return: '0', description: 'Chose the put, which expired worthless.' },
      bear: { underlying: 'Down, ends −25%', return: '25', description: 'Chose the put.' }
    },
    sp_usage: 'Rare in retail notes; illustrates how optionality on the payoff itself has a price.',
    risks: ['Cheaper than a straddle but the choice can turn out wrong'],
    faq: [{ q: 'Is it cheaper than a straddle?', a: 'Yes: after the choice date you only hold one option.' }],
    chart: {
      kind: 'exotic', T: 1,
      lines: [
        { label: 'If call chosen', f: s => Math.max(s - 100, 0) },
        { label: 'If put chosen', f: s => Math.max(100 - s, 0), alt: true }
      ],
      vlines: [{ x: 100, label: 'Strike' }],
      mc: { payoff: p => { const mid = p[Math.floor(p.length / 2)]; const end = p[p.length - 1]; return mid >= 100 ? Math.max(end - 100, 0) : Math.max(100 - end, 0); }, compare: { label: 'Straddle', payoff: p => Math.abs(p[p.length - 1] - 100) } },
      paths: { hlines: [{ y: 100, label: 'Strike' }], vmarkFrac: 0.5, outcome: p => { const mid = p[Math.floor(p.length / 2)]; const end = p[p.length - 1]; return mid >= 100 ? `Chose call → ${Math.max(end - 100, 0).toFixed(1)}` : `Chose put → ${Math.max(100 - end, 0).toFixed(1)}`; } }
    }
  },
  {
    id: 'range-accrual',
    name: 'Range Accrual',
    family: 'exotic',
    tag: 'Accrual',
    short_pitch: 'A coupon that accrues for each day the underlying stays inside a range.',
    complexity: 3,
    view: 'Range-bound market',
    key_terms: { range: '90 – 110', max_coupon: '6% p.a.', observation: 'Daily' },
    formulas: [
      { label: 'Coupon', tex: String.raw`\text{Coupon} = c \times \frac{\#\{\text{days with } L \le S_t \le U\}}{\#\{\text{days}\}}` },
      { label: 'Daily replication', tex: String.raw`\sum_{d} \frac{c}{N}\left(\mathbb{1}_{\{S_d \ge L\}} - \mathbb{1}_{\{S_d > U\}}\right)` }
    ],
    mechanics: ['Each day, check whether the underlying is inside the range.', 'Each day inside earns a fraction of the maximum coupon.', 'Each day outside earns nothing for that day.', 'It is a strip of daily digital options.'],
    scenarios: {
      bull: { underlying: 'Rallies above 110 in month 3', return: '≈ 1.5%', description: 'Few days in range.' },
      base: { underlying: 'Stays between 90 and 110', return: '6%', description: 'Full coupon.' },
      bear: { underlying: 'Falls below 90 in month 6', return: '≈ 3%', description: 'Half the days in range.' }
    },
    sp_usage: 'Common in rates notes (Euribor in a range) and equity/FX accrual notes.',
    risks: ['Coupon can fall to zero', 'Short volatility'],
    faq: [{ q: 'Why is it short volatility?', a: 'Higher volatility makes it more likely the underlying leaves the range, reducing the coupon.' }],
    chart: {
      kind: 'exotic', T: 1, xLabel: '% of days inside the range', yLabel: 'Coupon (%)',
      xMin: 0, xMax: 100,
      lines: [{ label: 'Coupon earned', f: d => 6 * d / 100 }],
      mc: { payoff: p => 6 * p.filter(x => x >= 90 && x <= 110).length / p.length, compare: { label: 'Max coupon', payoff: () => 6 } },
      paths: { hlines: [{ y: 90, label: 'Lower' }, { y: 110, label: 'Upper' }], outcome: p => { const f = p.filter(x => x >= 90 && x <= 110).length / p.length; return `${(f * 100).toFixed(0)}% days in range → coupon ${(6 * f).toFixed(2)}%`; } }
    }
  },
  {
    id: 'variance-swap',
    name: 'Variance Swap',
    family: 'exotic',
    tag: 'Volatility',
    short_pitch: 'Exchange realised variance for a fixed strike: a pure bet on volatility, with no directional exposure.',
    complexity: 4,
    view: 'Long or short realised volatility',
    key_terms: { strike: '20% vol', vega_notional: '1 per vol point', settlement: 'Cash at maturity' },
    formulas: [
      { label: 'Realised variance', tex: String.raw`\sigma_R^2 = \frac{252}{N}\sum_{i=1}^{N} \ln^2\!\left(\frac{S_i}{S_{i-1}}\right)` },
      { label: 'Payoff', tex: String.raw`N_{\text{var}}\left(\sigma_R^2 - K_{\text{var}}^2\right), \qquad N_{\text{var}} = \frac{N_{\text{vega}}}{2 K_{\text{var}}}` },
      { label: 'Replication', tex: String.raw`K_{\text{var}}^2 = \frac{2 e^{rT}}{T}\left[\int_0^{F} \frac{P(K)}{K^2}dK + \int_F^{\infty} \frac{C(K)}{K^2}dK\right]` }
    ],
    mechanics: ['Agree a variance strike today (quoted in vol points).', 'Measure daily log returns during the life.', 'At maturity, the long side receives realised variance minus the strike.', 'Convex in volatility: large vol spikes pay a lot.'],
    scenarios: {
      bull: { underlying: 'Realised vol 35%', return: '+21.9 vega pts', description: 'Volatility spike: large gain.' },
      base: { underlying: 'Realised vol 20%', return: '0', description: 'At the strike.' },
      bear: { underlying: 'Realised vol 12%', return: '−6.4 vega pts', description: 'Calm market: loss.' }
    },
    sp_usage: 'Banks issuing autocalls end up long or short volatility; variance and vol swaps are used to recycle that risk.',
    risks: ['Convexity: short positions can lose heavily in crashes'],
    faq: [{ q: 'Why variance and not volatility?', a: 'Variance can be replicated statically with a strip of options, so it is easier to hedge.' }],
    chart: {
      kind: 'exotic', T: 1, xLabel: 'Realised volatility (%)', yLabel: 'Payoff (vega points)',
      pathVols: [0.12, 0.18, 0.25, 0.32, 0.4],
      xMin: 5, xMax: 45,
      lines: [
        { label: 'Variance swap', f: v => (v * v - 400) / 40 },
        { label: 'Volatility swap', f: v => v - 20, alt: true }
      ],
      vlines: [{ x: 20, label: 'Strike 20%' }],
      paths: { outcome: p => { const rv = realisedVol(p); return `Realised vol ${rv.toFixed(1)}% → ${((rv * rv - 400) / 40).toFixed(1)} vega pts`; } }
    }
  },

  // ==========================================================
  // BONDS
  // ==========================================================
  {
    id: 'fixed-rate-bond',
    name: 'Fixed-Rate Bond',
    family: 'bond',
    tag: 'Plain vanilla',
    short_pitch: 'Pays a constant coupon every period and repays par at maturity. The reference bond.',
    complexity: 1,
    view: 'Income, rates expected stable or falling',
    key_terms: { coupon: '4% annual', maturity: '10 years', face_value: '100', price: 'Quoted in % of par' },
    formulas: [
      { label: 'Price', tex: String.raw`P = \sum_{k=1}^{n} \frac{C/f}{(1 + y/f)^{k}} + \frac{100}{(1 + y/f)^{n}}` },
      { label: 'Macaulay & modified duration', tex: String.raw`D_{\text{Mac}} = \frac{1}{P}\sum_{k} t_k \frac{CF_k}{(1 + y/f)^{k}}, \qquad D_{\text{Mod}} = \frac{D_{\text{Mac}}}{1 + y/f}` },
      { label: 'Price change', tex: String.raw`\frac{\Delta P}{P} \approx -D_{\text{Mod}}\,\Delta y + \tfrac{1}{2}\,\text{Cx}\,(\Delta y)^2` },
      { label: 'DV01', tex: String.raw`\text{DV01} = D_{\text{Mod}} \times P \times 0.0001` }
    ],
    mechanics: ['The investor pays the price (around 100) at issue.', 'Receives the coupon every period.', 'Receives the coupon plus par at maturity.', 'In between, the price moves inversely to market yields.'],
    scenarios: {
      bull: { underlying: 'Yields −1%', return: '≈ +8.5% price', description: 'Existing coupon becomes more attractive.' },
      base: { underlying: 'Yields stable', return: '4% p.a.', description: 'Earn the coupon; price stays near par.' },
      bear: { underlying: 'Yields +1%', return: '≈ −7.4% price', description: 'Price falls; held to maturity, still repaid at par.' }
    },
    sp_usage: 'Every structured note is a bond of the issuing bank; its rate and credit sensitivity come from this bond component.',
    risks: ['Interest rate risk (duration)', 'Credit risk of the issuer', 'Inflation risk', 'Reinvestment risk on coupons'],
    faq: [
      { q: 'Why do prices fall when rates rise?', a: 'The coupon is fixed: the price must fall until the bond yields as much as new bonds.' },
      { q: 'What is the difference between clean and dirty price?', a: 'The dirty price includes accrued interest since the last coupon; the quoted (clean) price does not.' }
    ],
    chart: { kind: 'bond', type: 'fixed', coupon: 4, maturity: 10, freq: 1, yield: 4 }
  },
  {
    id: 'zero-coupon-bond',
    name: 'Zero-Coupon Bond',
    family: 'bond',
    tag: 'Discount',
    short_pitch: 'No coupons: bought at a discount and repaid at par. The core of capital protection.',
    complexity: 1,
    view: 'Locked-in return to maturity',
    key_terms: { coupon: 'None', maturity: '5 years', issue_price: 'Below 100', duration: '= maturity' },
    formulas: [
      { label: 'Price', tex: String.raw`P = \frac{100}{(1 + y)^{T}} \quad\text{or}\quad P = 100\, e^{-rT}` },
      { label: 'Duration', tex: String.raw`D_{\text{Mac}} = T, \qquad D_{\text{Mod}} = \frac{T}{1 + y}` },
      { label: 'Option budget of a protected note', tex: String.raw`\text{Budget} = 100 - \frac{100 \times \text{Protection}}{(1 + y)^T} - \text{Fees}` }
    ],
    mechanics: ['Buy at a discount (e.g. 86 for 5 years at 3%).', 'No cash flows during the life.', 'The price accretes towards 100 ("pull to par").', 'Receive 100 at maturity.'],
    scenarios: {
      bull: { underlying: 'Yields −1%', return: '≈ +4.9% price', description: 'Sensitivity equals maturity.' },
      base: { underlying: 'Yields stable', return: '3% p.a.', description: 'Accretes to par.' },
      bear: { underlying: 'Yields +1%', return: '≈ −4.7% price', description: 'Temporary loss if sold early.' }
    },
    sp_usage: 'Capital-protected note = zero-coupon + options. Higher rates make the zero cheaper and leave more budget for upside.',
    risks: ['Highest duration for a given maturity', 'No income during the life', 'Issuer credit risk'],
    faq: [{ q: 'Why are zero-coupons so rate-sensitive?', a: 'All the cash arrives at maturity, so duration equals maturity.' }],
    chart: { kind: 'bond', type: 'zero', coupon: 0, maturity: 5, freq: 1, yield: 3 }
  },
  {
    id: 'government-bond',
    name: 'Government Bond',
    family: 'bond',
    tag: 'Sovereign',
    short_pitch: 'Debt of a state (OAT, Bund, Treasury, Gilt, BTP). The benchmark for the risk-free curve.',
    complexity: 1,
    view: 'Safety, liquidity, rates view',
    key_terms: { examples: 'OAT, Bund, UST, Gilt, BTP', issuance: 'Auctions', day_count: 'ACT/ACT', liquidity: 'Highest of the bond market' },
    formulas: [
      { label: 'Yield of a corporate bond', tex: String.raw`y_{\text{corp}} = y_{\text{gov}} + s_{\text{credit}}` },
      { label: 'Forward rate from spot rates', tex: String.raw`(1 + s_2)^2 = (1 + s_1)(1 + f_{1,2})` }
    ],
    mechanics: ['Issued by auction by the treasury agency (AFT in France).', 'Primary dealers make markets.', 'Prices define the government yield curve.', 'Used as collateral and for central bank operations.'],
    scenarios: {
      bull: { underlying: 'Flight to quality', return: 'Prices up', description: 'Yields fall in crises.' },
      base: { underlying: 'Stable rates', return: 'Coupon', description: 'Low but safe return.' },
      bear: { underlying: 'Inflation / fiscal stress', return: 'Prices down', description: 'Yields and spreads rise.' }
    },
    sp_usage: 'Defines the risk-free reference; structured note pricing adds the issuer\'s funding spread to swap or government rates.',
    risks: ['Interest rate risk', 'Sovereign risk for weaker states (spread vs Bund)', 'Inflation'],
    faq: [{ q: 'Are government bonds risk-free?', a: 'In their own currency, default risk is low for major issuers, but prices still move with rates, and weaker sovereigns trade at a spread.' }],
    chart: { kind: 'bond', type: 'fixed', coupon: 3, maturity: 10, freq: 1, yield: 3.2 }
  },
  {
    id: 'corporate-bond',
    name: 'Corporate Bond (IG / HY)',
    family: 'bond',
    tag: 'Credit',
    short_pitch: 'Debt of a company. Investment grade (BBB- and above) or high yield (BB+ and below).',
    complexity: 2,
    view: 'Extra yield for credit risk',
    key_terms: { rating: 'AAA … BBB− (IG) / BB+ … C (HY)', spread: 'Yield over government / swap', seniority: 'Senior secured → subordinated', covenants: 'Mostly in HY' },
    formulas: [
      { label: 'Expected loss', tex: String.raw`\text{EL} = \text{PD} \times \text{LGD} \times \text{EAD}, \qquad \text{LGD} = 1 - R` },
      { label: 'Credit triangle', tex: String.raw`s \approx \lambda\,(1 - R)` },
      { label: 'Spread measures', tex: String.raw`P = \sum_k \frac{CF_k}{\left(1 + z_k + s_Z\right)^{t_k}} \quad (\text{Z-spread } s_Z)` }
    ],
    mechanics: ['Issued via bank syndicates (bookbuilding).', 'Pays a spread above government or swap rates for credit risk.', 'Rating agencies assess default risk.', 'Price moves with rates AND with the credit spread.'],
    scenarios: {
      bull: { underlying: 'Spreads tighten', return: 'Price up', description: 'Credit improves or risk appetite rises.' },
      base: { underlying: 'Stable', return: 'Coupon', description: 'Earn rate + spread.' },
      bear: { underlying: 'Downgrade / default', return: 'Price falls / recovery ~40%', description: 'Credit losses.' }
    },
    sp_usage: 'Credit-linked notes transfer this risk; the issuer\'s own spread sets the funding level of structured notes.',
    risks: ['Default risk', 'Spread widening', 'Downgrade (fallen angel)', 'Liquidity'],
    faq: [{ q: 'What is a fallen angel?', a: 'A bond downgraded from investment grade to high yield, often forcing sales by IG-only investors.' }],
    chart: { kind: 'bond', type: 'fixed', coupon: 5.5, maturity: 7, freq: 1, yield: 5.5, spread: 2.3 }
  },
  {
    id: 'frn',
    name: 'Floating-Rate Note (FRN)',
    family: 'bond',
    tag: 'Floating',
    short_pitch: 'Coupon resets periodically to a reference rate plus a fixed spread. Almost no interest rate risk.',
    complexity: 2,
    view: 'Rising rates, low duration',
    key_terms: { coupon: '3M Euribor / €STR / SOFR + 1.00%', reset: 'Quarterly', duration: '≈ time to next reset', day_count: 'ACT/360' },
    formulas: [
      { label: 'Coupon', tex: String.raw`c_k = (L_{k-1} + m)\,\tau_k` },
      { label: 'Price at reset (discount margin = quoted margin)', tex: String.raw`P_{\text{reset}} = 100` },
      { label: 'Rate duration', tex: String.raw`D_{\text{rate}} \approx t_{\text{next reset}}, \qquad D_{\text{spread}} \approx \text{maturity}` }
    ],
    mechanics: ['Each period the coupon is fixed from the reference rate plus margin.', 'If rates rise, the next coupons rise too.', 'So the price stays close to par.', 'The remaining risk is credit (spread) risk.'],
    scenarios: {
      bull: { underlying: 'Rates +2%', return: 'Coupons up, price ≈ 100', description: 'Benefits from higher rates.' },
      base: { underlying: 'Stable', return: 'Rate + margin', description: 'Money-market-like income.' },
      bear: { underlying: 'Rates fall', return: 'Lower coupons', description: 'Income falls, price stable.' }
    },
    sp_usage: 'Swapping a fixed bond into floating (asset swap) is how banks and investors isolate credit spreads.',
    risks: ['Income falls when rates fall', 'Credit/spread risk remains'],
    faq: [{ q: 'Why does an FRN price stay near par?', a: 'Coupons are reset to market rates, so the bond always pays the going rate.' }],
    chart: { kind: 'bond', type: 'frn', coupon: 1, maturity: 5, freq: 4, yield: 3 }
  },
  {
    id: 'inflation-linked',
    name: 'Inflation-Linked Bond',
    family: 'bond',
    tag: 'Inflation',
    short_pitch: 'Principal (and so coupons) indexed to inflation: protects real purchasing power.',
    complexity: 2,
    view: 'Inflation protection',
    key_terms: { examples: 'OATi, OAT€i, TIPS, Linkers', real_coupon: '1%', index: 'CPI with lag', floor: 'Par floor at maturity (most)' },
    formulas: [
      { label: 'Index ratio', tex: String.raw`IR_t = \frac{CPI_t}{CPI_0}` },
      { label: 'Cash flows', tex: String.raw`\text{Coupon}_t = c_{\text{real}} \times 100 \times IR_t, \qquad \text{Redemption} = 100 \times \max(IR_T, 1)` },
      { label: 'Fisher / breakeven inflation', tex: String.raw`(1 + y_{\text{nom}}) = (1 + y_{\text{real}})(1 + \pi_{\text{BE}})` }
    ],
    mechanics: ['The principal is multiplied by the inflation index ratio.', 'The real coupon is paid on the indexed principal.', 'At maturity, the indexed principal is repaid (floored at par).', 'The yield is a real yield.'],
    scenarios: {
      bull: { underlying: 'Inflation 5%', return: 'Nominal cash flows rise', description: 'Beats a nominal bond.' },
      base: { underlying: 'Inflation = breakeven', return: 'Same as nominal', description: 'No advantage.' },
      bear: { underlying: 'Deflation', return: 'Par floor', description: 'Underperforms nominal bonds.' }
    },
    sp_usage: 'Inflation-linked notes and inflation swaps share the same breakeven logic.',
    risks: ['Real-rate risk (duration)', 'Lower return if inflation is below breakeven'],
    faq: [{ q: 'What is breakeven inflation?', a: 'The inflation rate at which a linker and a nominal bond with the same maturity give the same return.' }],
    chart: { kind: 'bond', type: 'linker', coupon: 1, maturity: 10, freq: 1, yield: 1, inflation: 2.5 }
  },
  {
    id: 'callable-bond',
    name: 'Callable Bond',
    family: 'bond',
    tag: 'Embedded option',
    short_pitch: 'The issuer can redeem early. The investor is short a call and earns a higher yield.',
    complexity: 3,
    view: 'Extra yield, rates stable',
    key_terms: { coupon: '5%', maturity: '10 years', call: 'At 100 from year 3 (annually)', measure: 'Yield to worst' },
    formulas: [
      { label: 'Decomposition', tex: String.raw`P_{\text{callable}} = P_{\text{straight}} - V_{\text{call}}` },
      { label: 'Yield to worst', tex: String.raw`\text{YTW} = \min\left(\text{YTM},\ \text{YTC}_1, \dots, \text{YTC}_m\right)` },
      { label: 'Negative convexity', tex: String.raw`\frac{\partial^2 P}{\partial y^2} < 0 \text{ when } y \ll c` }
    ],
    mechanics: ['Pays a coupon like a normal bond.', 'From the first call date, the issuer may repay at the call price.', 'Issuers call when rates fall (they refinance cheaper).', 'So the price is capped near the call price: negative convexity.'],
    scenarios: {
      bull: { underlying: 'Rates fall', return: 'Called at 100', description: 'Limited gain, reinvestment at lower rates.' },
      base: { underlying: 'Stable', return: 'Higher coupon', description: 'Extra yield vs straight bond.' },
      bear: { underlying: 'Rates rise', return: 'Not called, price falls', description: 'Full downside of a long bond.' }
    },
    sp_usage: 'Callable fixed-rate and callable range accrual notes: the investor sells a Bermudan swaption to the issuer for a higher coupon.',
    risks: ['Reinvestment risk', 'Negative convexity', 'Uncertain maturity'],
    faq: [{ q: 'Why does the price stop rising when rates fall?', a: 'The market expects the issuer to call at 100, so nobody pays much more than the call price.' }],
    chart: { kind: 'bond', type: 'callable', coupon: 5, maturity: 10, freq: 1, yield: 5, callYear: 3, callPrice: 100 }
  },
  {
    id: 'puttable-bond',
    name: 'Puttable Bond',
    family: 'bond',
    tag: 'Embedded option',
    short_pitch: 'The investor can sell the bond back to the issuer at par. Protection against rising rates.',
    complexity: 3,
    view: 'Protection against rising rates or credit deterioration',
    key_terms: { coupon: '3.5%', maturity: '10 years', put: 'At 100 in year 3' },
    formulas: [
      { label: 'Decomposition', tex: String.raw`P_{\text{puttable}} = P_{\text{straight}} + V_{\text{put}}` },
      { label: 'Price floor (approx.)', tex: String.raw`P \gtrsim \frac{\text{Put price}}{(1 + y)^{t_{\text{put}}}}` }
    ],
    mechanics: ['Pays a (lower) coupon.', 'On the put date, the holder can ask for repayment at par.', 'If rates have risen, the holder puts and reinvests at higher yields.', 'The price has a floor near the discounted put price.'],
    scenarios: {
      bull: { underlying: 'Rates fall', return: 'Price rises', description: 'Holder keeps the bond.' },
      base: { underlying: 'Stable', return: 'Lower coupon', description: 'Paid for the option.' },
      bear: { underlying: 'Rates rise', return: 'Put at 100', description: 'Losses limited.' }
    },
    sp_usage: 'Shows how the holder pays for optionality with a lower coupon, the mirror image of a callable.',
    risks: ['Lower yield', 'Put depends on the issuer being able to pay'],
    faq: [{ q: 'Does the put protect against default?', a: 'Only if exercised before the issuer gets into trouble; it is still a claim on the issuer.' }],
    chart: { kind: 'bond', type: 'puttable', coupon: 3.5, maturity: 10, freq: 1, yield: 3.5, putYear: 3, putPrice: 100 }
  },
  {
    id: 'convertible-bond',
    name: 'Convertible Bond',
    family: 'bond',
    tag: 'Hybrid',
    short_pitch: 'A bond that can be converted into shares: bond floor on the downside, equity upside.',
    complexity: 3,
    view: 'Equity upside with a bond floor',
    key_terms: { coupon: '1.5%', maturity: '5 years', conversion_price: '120 (ratio 0.833)', components: 'Bond + call on the stock' },
    formulas: [
      { label: 'Parity (conversion value)', tex: String.raw`\text{Parity} = \text{Conversion ratio} \times S` },
      { label: 'Value', tex: String.raw`V_{\text{CB}} \approx \max(\text{Bond floor},\ \text{Parity}) + \text{option time value}` },
      { label: 'Bond + call decomposition', tex: String.raw`V_{\text{CB}} = \text{Bond floor} + \text{Ratio} \times C\!\left(S, \tfrac{100}{\text{Ratio}}, T\right)` },
      { label: 'Conversion premium', tex: String.raw`\text{Premium} = \frac{V_{\text{CB}}}{\text{Parity}} - 1` }
    ],
    mechanics: ['Pays a low coupon.', 'The holder can convert into a fixed number of shares.', 'If the stock falls, the bond floor protects (credit permitting).', 'If the stock rises, the convertible behaves like the shares.'],
    scenarios: {
      bull: { underlying: 'Stock +60%', return: 'Tracks the shares', description: 'Converted, equity-like.' },
      base: { underlying: 'Stock flat', return: 'Coupon + floor', description: 'Bond-like.' },
      bear: { underlying: 'Stock −50%', return: 'Near bond floor', description: 'Protected unless credit deteriorates.' }
    },
    sp_usage: 'Same building blocks as a capital-protected note (bond + call), but issued by the company itself and on its own shares.',
    risks: ['Credit risk (bond floor falls if the issuer weakens)', 'Low coupon', 'Dilution / call features'],
    faq: [{ q: 'Why do issuers like convertibles?', a: 'They pay a lower coupon, in exchange for giving investors the option on the shares.' }],
    chart: { kind: 'bond', type: 'convertible', coupon: 1.5, maturity: 5, freq: 1, yield: 4, ratio: 100 / 120, stock: 100, vol: 30 }
  },
  {
    id: 'perpetual-bond',
    name: 'Perpetual Bond',
    family: 'bond',
    tag: 'Hybrid',
    short_pitch: 'No maturity date: pays coupons forever unless the issuer calls it.',
    complexity: 2,
    view: 'High income, long duration',
    key_terms: { coupon: '5%', maturity: 'None', call: 'Usually after 5 or 10 years', seniority: 'Often subordinated' },
    formulas: [
      { label: 'Price (no call)', tex: String.raw`P = \frac{C}{y}` },
      { label: 'Duration', tex: String.raw`D_{\text{Mac}} = \frac{1 + y}{y}, \qquad D_{\text{Mod}} = \frac{1}{y}` }
    ],
    mechanics: ['Pays coupons indefinitely.', 'The issuer may call at par on call dates.', 'Often subordinated, with coupon deferral clauses.', 'If not called, the coupon may reset ("extension risk").'],
    scenarios: {
      bull: { underlying: 'Yields −1%', return: 'Large gain', description: 'Very long duration.' },
      base: { underlying: 'Stable', return: 'High coupon', description: 'Income.' },
      bear: { underlying: 'Yields +1%', return: 'Large loss, not called', description: 'Extension risk.' }
    },
    sp_usage: 'Banks issue perpetuals as AT1 capital; they are the riskiest bank debt.',
    risks: ['Extension risk', 'Subordination', 'Coupon deferral'],
    faq: [{ q: 'How can a bond have no maturity?', a: 'The issuer never has to repay; investors are paid through coupons and can sell in the market.' }],
    chart: { kind: 'bond', type: 'perpetual', coupon: 5, maturity: 50, freq: 1, yield: 5 }
  },
  {
    id: 'coco-at1',
    name: 'Contingent Convertible (AT1 CoCo)',
    family: 'bond',
    tag: 'Bank capital',
    short_pitch: 'Perpetual bank bond written down or converted into shares if capital falls below a trigger.',
    complexity: 4,
    view: 'High yield on bank capital',
    key_terms: { trigger: 'CET1 < 5.125% (or 7%)', loss_absorption: 'Write-down or conversion', coupons: 'Discretionary, non-cumulative', call: 'First call after 5 years' },
    formulas: [
      { label: 'Payoff at trigger', tex: String.raw`V = \begin{cases} 100 & \text{CET1} \ge \text{trigger} \\ 100\,(1 - \text{write-down}) & \text{CET1} < \text{trigger} \end{cases}` },
      { label: 'Credit-derivative approximation', tex: String.raw`s_{\text{CoCo}} \approx \lambda_{\text{trigger}}\,(1 - R_{\text{CoCo}})` }
    ],
    mechanics: ['Pays a high coupon, which the bank can cancel.', 'If the bank\'s CET1 ratio falls below the trigger, the bond is written down or converted into equity.', 'The regulator can also impose losses (point of non-viability).', 'Perpetual, callable after 5 years.'],
    scenarios: {
      bull: { underlying: 'Strong capital', return: 'High coupon, called', description: 'Bond-like.' },
      base: { underlying: 'Stable', return: 'Coupon', description: 'Coupons paid.' },
      bear: { underlying: 'Capital breach / resolution', return: 'Write-down to 0', description: 'Equity-like loss, sometimes before shareholders (Credit Suisse 2023).' }
    },
    sp_usage: 'Sits just above equity in a bank\'s capital stack, below the senior debt under which structured notes are usually issued.',
    risks: ['Write-down risk', 'Coupon cancellation', 'Extension risk', 'Regulatory intervention'],
    faq: [{ q: 'Why are AT1 yields so high?', a: 'Investors absorb losses before senior creditors, with discretionary coupons and no maturity.' }],
    chart: { kind: 'bond', type: 'coco', coupon: 7, maturity: 5, freq: 1, yield: 7, trigger: 5.125 }
  },
  {
    id: 'covered-bond',
    name: 'Covered Bond',
    family: 'bond',
    tag: 'Secured',
    short_pitch: 'Bank bond backed by a ring-fenced pool of mortgages or public loans. Dual recourse, usually AAA.',
    complexity: 2,
    view: 'Near-sovereign safety, extra yield',
    key_terms: { collateral: 'Cover pool of mortgages / public loans', recourse: 'Issuer + cover pool', rating: 'Usually AAA', examples: 'Pfandbriefe, obligations foncières' },
    formulas: [
      { label: 'Overcollateralisation', tex: String.raw`OC = \frac{\text{Cover pool}}{\text{Covered bonds outstanding}} - 1` }
    ],
    mechanics: ['The bank sets aside a pool of high-quality loans.', 'Bondholders have a claim on the bank and, if it fails, on the pool.', 'The pool stays on the bank\'s balance sheet (unlike securitisation).', 'Overcollateralisation adds a buffer.'],
    scenarios: {
      bull: { underlying: 'Rates fall', return: 'Price up', description: 'Rate-driven like governments.' },
      base: { underlying: 'Stable', return: 'Gov + small spread', description: 'Low-risk income.' },
      bear: { underlying: 'Issuer default', return: 'Cover pool pays', description: 'Historically no losses on major markets.' }
    },
    sp_usage: 'Part of bank funding alongside senior unsecured debt and structured notes.',
    risks: ['Rate risk', 'Small spread', 'Quality of cover pool'],
    faq: [{ q: 'How is it different from an MBS?', a: 'The loans stay on the bank balance sheet and investors keep a claim on the bank itself.' }],
    chart: { kind: 'bond', type: 'fixed', coupon: 3.25, maturity: 7, freq: 1, yield: 3.4 }
  },
  {
    id: 'amortizing-bond',
    name: 'Amortising Bond / ABS',
    family: 'bond',
    tag: 'Amortising',
    short_pitch: 'Principal is repaid gradually over the life, as with loans and securitisations.',
    complexity: 2,
    view: 'Shorter average life',
    key_terms: { coupon: '4%', maturity: '10 years', amortisation: 'Equal principal each year', average_life: '≈ 5.5 years' },
    formulas: [
      { label: 'Outstanding principal', tex: String.raw`N_k = 100\left(1 - \frac{k}{n}\right)` },
      { label: 'Cash flow', tex: String.raw`CF_k = \frac{100}{n} + c\, N_{k-1}` },
      { label: 'Weighted average life', tex: String.raw`\text{WAL} = \sum_k t_k \frac{\text{Principal}_k}{100}` }
    ],
    mechanics: ['Each period, part of the principal is repaid.', 'Coupons are paid on the remaining principal.', 'Average life and duration are shorter than a bullet bond.', 'ABS/MBS also face prepayments when borrowers repay early.'],
    scenarios: {
      bull: { underlying: 'Rates fall', return: 'Price up, prepayments rise', description: 'Prepayment limits gains (MBS).' },
      base: { underlying: 'Stable', return: 'Steady cash flows', description: 'Income + principal.' },
      bear: { underlying: 'Rates rise', return: 'Price down, slower prepayments', description: 'Extension risk.' }
    },
    sp_usage: 'Securitisation tranches (senior / mezzanine / equity) are another way of slicing credit risk, like CLNs and CDO tranches.',
    risks: ['Prepayment and extension risk', 'Credit risk of the underlying loans'],
    faq: [{ q: 'What is WAL?', a: 'The average time until the principal is repaid, weighted by the principal amounts.' }],
    chart: { kind: 'bond', type: 'amortizing', coupon: 4, maturity: 10, freq: 1, yield: 4 }
  },
  {
    id: 'step-up-bond',
    name: 'Step-Up Bond',
    family: 'bond',
    tag: 'Coupon structure',
    short_pitch: 'Coupon increases on a predefined schedule, often combined with an issuer call.',
    complexity: 2,
    view: 'Rising rates expected',
    key_terms: { coupons: '2% → 3% → 4% → 5%', maturity: '8 years', call: 'Often callable at each step' },
    formulas: [{ label: 'Price', tex: String.raw`P = \sum_k \frac{c_k}{(1 + y)^{k}} + \frac{100}{(1 + y)^{n}}, \quad c_k \text{ increasing}` }],
    mechanics: ['Coupon starts low and steps up on fixed dates.', 'Can also be linked to rating changes (step-up on downgrade) or ESG targets (sustainability-linked).', 'If callable, the issuer redeems before the high coupons if rates allow.'],
    scenarios: {
      bull: { underlying: 'Rates fall', return: 'Called early', description: 'Investor misses high coupons.' },
      base: { underlying: 'Stable', return: 'Average coupon', description: 'As planned.' },
      bear: { underlying: 'Rates rise', return: 'Rising coupons cushion', description: 'Better than a fixed bond.' }
    },
    sp_usage: 'Popular in retail structured notes ("rising coupon" notes), often callable by the issuer.',
    risks: ['Call risk', 'Low early coupons'],
    faq: [{ q: 'Is the average coupon what I will earn?', a: 'Only if the bond is not called. If callable, compare yield to worst.' }],
    chart: { kind: 'bond', type: 'stepup', coupon: 2, maturity: 8, freq: 1, yield: 3.5, steps: [2, 2, 3, 3, 4, 4, 5, 5] }
  },
  {
    id: 'credit-linked-note',
    name: 'Credit-Linked Note (CLN)',
    family: 'bond',
    tag: 'Credit derivative',
    short_pitch: 'A note that pays an enhanced coupon unless a reference entity suffers a credit event.',
    complexity: 3,
    view: 'Earn a credit spread on a chosen name',
    key_terms: { reference: 'Single company or index', coupon: 'Rate + CDS spread', credit_event: 'Bankruptcy, failure to pay, restructuring', recovery: '≈ 40%' },
    formulas: [
      { label: 'Decomposition', tex: String.raw`\text{CLN} = \text{Funded note} + \text{Sold CDS protection}` },
      { label: 'Survival probability', tex: String.raw`Q(t) = e^{-\lambda t}, \qquad \lambda \approx \frac{s_{\text{CDS}}}{1 - R}` },
      { label: 'Value', tex: String.raw`V = \sum_k c\,Q(t_k)\,DF_k + 100\,Q(T)\,DF_T + 100\,R\sum_k \left[Q(t_{k-1}) - Q(t_k)\right] DF_k` }
    ],
    mechanics: ['Investor pays 100 to the issuer.', 'Receives a coupon including the CDS spread of the reference entity.', 'If no credit event: par at maturity.', 'If a credit event: coupons stop and the investor receives the recovery value.'],
    scenarios: {
      bull: { underlying: 'No credit event', return: 'Full coupons + 100', description: 'Enhanced yield.' },
      base: { underlying: 'Spread widens', return: 'Mark-to-market loss', description: 'Recovered if no default.' },
      bear: { underlying: 'Credit event year 3', return: '≈ 40 + coupons received', description: 'Loss of 60% of capital.' }
    },
    sp_usage: 'See CLN products in the library: double credit exposure (reference entity + issuer).',
    risks: ['Reference entity default', 'Issuer default', 'Liquidity'],
    faq: [{ q: 'Why two credit risks?', a: 'You lose if the reference entity defaults, and also if the issuing bank defaults.' }],
    chart: { kind: 'bond', type: 'cln', coupon: 5, maturity: 5, freq: 1, yield: 3, hazard: 2, recovery: 40 }
  },
  {
    id: 'green-bond',
    name: 'Green / Sustainability Bond',
    family: 'bond',
    tag: 'ESG',
    short_pitch: 'Use of proceeds earmarked for green or social projects; or coupon linked to ESG targets.',
    complexity: 1,
    view: 'ESG allocation with bond risk',
    key_terms: { types: 'Green, Social, Sustainability, Sustainability-linked', framework: 'ICMA principles, EU Green Bond Standard', reporting: 'Annual allocation & impact' },
    formulas: [
      { label: 'Greenium', tex: String.raw`\text{Greenium} = y_{\text{conventional}} - y_{\text{green}}` },
      { label: 'Sustainability-linked step-up', tex: String.raw`c = c_0 + 0.25\% \cdot \mathbb{1}_{\{\text{KPI target missed}\}}` }
    ],
    mechanics: ['Same credit as the issuer\'s other bonds.', 'Proceeds fund eligible projects (renewables, social housing...).', 'Sustainability-linked bonds instead raise the coupon if KPIs are missed.'],
    scenarios: {
      bull: { underlying: 'Rates fall', return: 'Price up', description: 'Rate-driven.' },
      base: { underlying: 'Stable', return: 'Coupon (slight greenium)', description: 'Like a conventional bond.' },
      bear: { underlying: 'Greenwashing concerns', return: 'Reputational risk', description: 'Credit unaffected.' }
    },
    sp_usage: 'Banks also issue green structured notes, where proceeds are allocated to green assets.',
    risks: ['Same rate and credit risks', 'Greenwashing'],
    faq: [{ q: 'Is a green bond safer?', a: 'No: it has the same credit risk as the issuer\'s conventional bonds.' }],
    chart: { kind: 'bond', type: 'fixed', coupon: 3, maturity: 10, freq: 1, yield: 3.1 }
  }
];

// ---------- Helpers used by chart definitions ----------

function avgMonthly(path) {
  const step = Math.max(1, Math.floor((path.length - 1) / 12));
  let sum = 0, n = 0;
  for (let i = step; i < path.length; i += step) { sum += path[i]; n++; }
  return n ? sum / n : path[path.length - 1];
}

function cliquetPayoff(path, perYear) {
  let total = 0;
  for (let i = perYear; i < path.length; i += perYear) {
    const r = (path[i] / path[i - perYear] - 1) * 100;
    total += Math.min(Math.max(r, 0), 8);
  }
  return Math.max(total, 0);
}

function realisedVol(path) {
  let s = 0;
  for (let i = 1; i < path.length; i++) {
    const l = Math.log(path[i] / path[i - 1]);
    s += l * l;
  }
  return Math.sqrt(s * 252 / (path.length - 1)) * 100;
}
