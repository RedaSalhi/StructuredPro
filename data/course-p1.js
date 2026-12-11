// ============================================
// DESK COURSE · PART I · INTRODUCTION
// Markets, the trading floor, option fundamentals, spot / forward.
// Lesson bodies are String.raw so LaTeX needs no double escaping.
// Inline maths: \( ... \)   Display maths: \[ ... \]
// ============================================
window.COURSE = window.COURSE || [];

COURSE.push({
  id: 'markets',
  part: 1,
  title: 'Markets and the trading floor',
  summary: 'The four big asset classes, what a structured product is made of, who does what on the floor, and how a note is booked.',
  minutes: 25,
  lessons: [
    {
      id: 'asset-classes',
      title: 'The four asset classes',
      body: String.raw`
<p>Before pricing anything, know the ground you stand on. Each asset class has its own size, liquidity, volatility and calendar.</p>

<figure class="fig-photo wide"><img src="assets/img/course/wheat-pit-1920.jpg" alt="Traders shouting and signalling orders in the wheat pit of the Chicago Board of Trade around 1920" loading="lazy"><figcaption>The wheat pit of the Chicago Board of Trade, around 1920. Commodity futures were the first organised derivatives market, traded by open outcry and hand signals until electronic screens took over. <span class="img-credit">Library of Congress, Prints and Photographs Division · Public domain</span></figcaption></figure>
<h4>Equity</h4>
<ul>
  <li><strong>Size.</strong> More than $500 billion traded every day (2014). That is smaller than rates or FX.</li>
  <li><strong>Volatility.</strong> High: around 20% for the main European and US indices.</li>
  <li><strong>Role.</strong> Long-term financing for companies, through IPOs and capital increases.</li>
  <li><strong>Venue.</strong> Most trades happen on organised exchanges, not over the counter (OTC).</li>
  <li><strong>Total return vs price return.</strong> A <em>total return</em> index reinvests dividends (e.g. SX5T). A <em>price return</em> index does not (e.g. SX5E). The difference matters for every forward you will compute.</li>
</ul>

<table class="c-table">
  <thead><tr><th>Region</th><th>Main indices</th></tr></thead>
  <tbody>
    <tr><td>Europe</td><td>Euro Stoxx 50 (SX5E)</td></tr>
    <tr><td>Germany</td><td>DAX</td></tr>
    <tr><td>United Kingdom</td><td>FTSE</td></tr>
    <tr><td>South Korea</td><td>KOSPI</td></tr>
    <tr><td>Spain</td><td>IBEX</td></tr>
    <tr><td>France</td><td>CAC 40, SBF 120</td></tr>
    <tr><td>Hong Kong</td><td>Hang Seng (HSI)</td></tr>
    <tr><td>Italy</td><td>MIB</td></tr>
    <tr><td>Japan</td><td>Nikkei, TOPIX</td></tr>
    <tr><td>Switzerland</td><td>SMI</td></tr>
    <tr><td>USA</td><td>S&amp;P 500, Russell 2000 (US small caps), Nasdaq 100, XLF (financials)</td></tr>
  </tbody>
</table>

<p><strong>What makes equity special.</strong></p>
<ul>
  <li>The earnings and dividend seasons.</li>
  <li>Corporate actions (takeover bids, IPOs, splits, mergers).</li>
  <li>Prices that also move with neighbouring markets: securities lending and borrowing (repo), derivatives hedging flows.</li>
</ul>

<h4>Rates</h4>
<ul>
  <li><strong>Size.</strong> More than $8,000 billion a day (2014), about three quarters of it in interest rate derivatives.</li>
  <li><strong>What trades.</strong> Money market instruments, Treasury bills and sovereign bonds, corporate bonds, and rate derivatives (caps, floors, FRAs, IRS, CMS, swaptions).</li>
</ul>

<h4>Foreign exchange</h4>
<ul>
  <li><strong>Size.</strong> More than $4,000 billion a day (2014).</li>
  <li><strong>Concentration.</strong> Close to 60% of volume is in three pairs: EUR/USD (about 28%), USD/JPY (about 17%) and GBP/USD (about 14%).</li>
  <li><strong>Hours.</strong> OTC and open 24 hours a day: Asia 00:00 to 08:00 GMT, Europe 08:00 to 16:00, America 12:00 to 20:00.</li>
  <li><strong>Drivers.</strong> Very sensitive to the macro picture: policy rates, inflation, GDP, unemployment (watch the US figures).</li>
</ul>

<h4>Commodities</h4>
<ul>
  <li><strong>Energy.</strong> Oil, natural gas, power, coal.</li>
  <li><strong>Agriculture.</strong> Grains (wheat, corn), softs (cotton, cocoa, coffee, sugar), oils (palm, sunflower), livestock and dairy.</li>
  <li><strong>Metals and minerals.</strong> Precious (gold, silver, platinum), base (copper, aluminium), ferrous (steel), minerals (phosphate).</li>
</ul>

<table class="c-table">
  <thead><tr><th>Exchange</th><th>Commodities</th><th>Location</th><th>Founded</th></tr></thead>
  <tbody>
    <tr><td>NYMEX</td><td>Energy, metals, agriculture</td><td>New York</td><td>1882</td></tr>
    <tr><td>ICE</td><td>Agriculture, energy</td><td>Atlanta</td><td>2000</td></tr>
    <tr><td>CBOT</td><td>Agriculture, energy</td><td>Chicago</td><td>1848</td></tr>
    <tr><td>NYSE Euronext</td><td>Agriculture</td><td>New York (head office)</td><td>2007</td></tr>
    <tr><td>BM&amp;FBOVESPA</td><td>Agriculture</td><td>São Paulo</td><td>1890</td></tr>
    <tr><td>LME</td><td>Metals</td><td>London</td><td>1876</td></tr>
    <tr><td>COMEX</td><td>Metals</td><td>New York</td><td>1933</td></tr>
  </tbody>
</table>
<p>NYMEX, CBOT and COMEX all belong to the CME Group.</p>

<div class="desk-note"><strong>On the desk.</strong> Interviewers like one number and one consequence. "Equity is the smallest of the three by volume but the most volatile, so equity derivatives desks live on volatility, dividends and repo." That sentence shows you know why the asset class matters to a trader.</div>
`
    },
    {
      id: 'structured-products',
      title: 'What a structured product is made of',
      body: String.raw`
<p>Structured products are tailor-made investments built to answer a client's need. They are assembled from <strong>building blocks</strong> (zero-coupon bond, options, swaps, and so on) and can offer a guaranteed capital, a guaranteed coupon, and/or an exposure to a specific market factor.</p>

<ul>
  <li><strong>An investment that offers either:</strong> capital protection; a coupon level (reverse convertibles); or a specific exposure or hedge.</li>
  <li><strong>Built from</strong> several building blocks (rates, vanilla options, ...) or through a complex structure (CDOs, ...).</li>
  <li><strong>Indexed on a market parameter.</strong>
    <ul>
      <li>A "classic" parameter: a share price, a rate.</li>
      <li>An "implied" parameter: volatility, correlation, smile, dividends, credit spread.</li>
    </ul>
  </li>
</ul>

<h4>Capital guaranteed note: zero-coupon leg plus option leg</h4>
<p>The note splits into a <strong>zero-coupon leg</strong> that rebuilds the capital at maturity and an <strong>option leg</strong> that gives the exposure. For a guarantee of 100 over \(n\) years:</p>
\[ ZC = \frac{100}{(1 + r_{ZC})^{n}} \qquad \text{budget for the option} = 100 - ZC \]
<figure class="fig" data-fig="cg-split"></figure>
<p>If the option costs \(X\%\) of nominal, the client gets a participation (indexation) of</p>
\[ \text{participation} = \frac{100 - ZC}{X} \]
<ul>
  <li>The option gives leverage, so a small budget buys a real exposure.</li>
  <li>The issuer's rating sits inside the zero-coupon rate: usually the bank's own funding rate, unless the note is repackaged.</li>
  <li>The note can guarantee 100% of capital or less: a lower guarantee frees budget and raises the participation.</li>
</ul>
<div class="lab" data-lab="cg-note"></div>

<h4>Coupon note: the reverse convertible</h4>
<p>To pay an attractive coupon when rates are low, a reverse convertible <strong>sells a put</strong>, cashes the premium, and invests premium plus capital. The client earns a high coupon but carries capital risk if the underlying falls. Variant: the <strong>RCKI</strong>, a reverse convertible whose put is knock-in (down-and-in).</p>
<p>The price waterfall is: premium received, plus the return on the invested capital, minus the bank's margin, gives the client's coupon.</p>

<div class="desk-note"><strong>On the desk.</strong> "Rates up, participation up" is the first sensitivity any structurer checks on a capital guaranteed note: a higher zero-coupon rate makes the ZC cheaper and leaves more budget for the option. See the <a href="#product-reverse-convertible">Reverse Convertible</a> and the <a href="#instrument-zero-coupon-bond">zero-coupon bond</a> stations.</div>
`
    },
    {
      id: 'floor',
      title: 'Who does what on the trading floor',
      body: String.raw`
<p>The front office of a trading floor is usually split into three teams.</p>
<div class="trio">
  <div><strong>Sales</strong><span>Talk to clients and sell the products.</span></div>
  <div><strong>Structuring / engineering</strong><span>Design the products and, sometimes, price them for sales. Can also run some calculations (CVA, FVA, ...).</span></div>
  <div><strong>Trading</strong><span>Hedge the position the bank takes when it sells structured products. Usually organised by asset class and by underlying.</span></div>
</div>
<figure class="fig" data-fig="desk-org"></figure>
<p><strong>Clients</strong>, by region and by type:</p>
<ul>
  <li><strong>Retail:</strong> distribution networks, private banks.</li>
  <li><strong>Institutionals:</strong> banks, insurers, pension funds, sovereign funds, asset managers.</li>
  <li><strong>Corporates:</strong> large companies, SMEs, local authorities.</li>
</ul>
<p>In one line: <em>sales sell the products, engineering builds them, trading manages them.</em></p>
<figure class="fig-photo wide"><img src="assets/img/nyse-floor.jpg" alt="Traders on the floor of the New York Stock Exchange" loading="lazy"><figcaption>The floor of the New York Stock Exchange. Bank desks hedge the options inside structured products on markets like this one, now mostly electronically. <span class="img-credit">NYSE floor · Carol M. Highsmith, Library of Congress · Public domain</span></figcaption></figure>

`
    },
    {
      id: 'booking',
      title: 'How a note is booked: the EMTN flows',
      body: String.raw`
<p>From the bank's side, a structured product is modelled in accounting as flows exchanged between external entities (the client) and internal ones, the <strong>trading books</strong>. Every flow goes through a <strong>structuring book</strong> (book de montage). For a note:</p>
<ol class="steps">
  <li>The client pays 100.</li>
  <li>The 100 is placed with Treasury for the life of the deal.</li>
  <li>Treasury pays an interbank rate (Euribor or Libor type) <strong>plus a spread</strong> on this deposit. The spread depends on the bank's rating and on its appetite for liquidity.</li>
  <li>The floating flows are paid as they come (running) to the <strong>vanilla rates trading book</strong>, which pays an <strong>upfront</strong> (soulte) at the start of the deal.</li>
  <li>The upfront goes to the <strong>exotic trading book</strong> to buy the option.</li>
  <li>At maturity the exotic trader pays the option payoff and Treasury returns the 100. The client receives 100 + option payoff.</li>
</ol>
<figure class="fig" data-fig="emtn"></figure>
<div class="desk-note"><strong>On the desk.</strong> The funding spread is why the same payoff is cheaper to offer from a bank with weaker credit: it pays more on the deposit, so the upfront that buys the option is larger. The client is paid for carrying the issuer's credit risk.</div>
`
    }
  ],
  drills: [
    { q: 'A 5-year capital guaranteed note. The 5-year ZC rate is 3% and the call costs 20%. What participation can you offer? And with a 95% guarantee?',
      a: String.raw`ZC \(= 100/1.03^5 \approx 86.26\), so the option budget is \(13.74\) and the participation is \(13.74/20 \approx 69\%\). With a 95% guarantee the ZC costs \(95/1.03^5 \approx 81.95\), the budget is \(18.05\) and the participation rises to about \(90\%\).` },
    { q: 'Why do reverse convertibles become popular when rates are low?',
      a: 'With low rates the capital placed with Treasury earns little, so a plain note cannot pay a visible coupon. Selling a put adds the premium to the coupon. The client is paid for the downside risk he takes on.' },
    { q: 'Walk me through the flows of an EMTN in the bank\'s books.',
      a: 'Client pays 100 to the structuring book, which places it with Treasury. Treasury pays Euribor + spread, the running flows go to the vanilla rates book, which pays an upfront. The upfront buys the option from the exotic book. At maturity Treasury returns 100 and the exotic book pays the payoff: the client gets 100 + payoff.' },
    { q: 'What is the difference between SX5E and SX5T?',
      a: 'SX5E is the price return Euro Stoxx 50: dividends are not reinvested. SX5T is total return: dividends are reinvested. Forwards and option prices on SX5E must account for the dividends the index loses.' }
  ],
  checkpoint: [
    { q: 'Which asset class has the largest daily volume (2014 figures)?', choices: ['Equity', 'Rates', 'FX'], correct: 1, why: 'Rates: more than $8,000bn a day, against $4,000bn for FX and $500bn for equity.' },
    { q: 'On a capital guaranteed note, the ZC rate rises. All else equal, the participation...', choices: ['falls', 'does not change', 'rises'], correct: 2, why: 'The ZC is cheaper, so 100 − ZC grows and buys more options.' },
    { q: 'In the EMTN flow, who pays the upfront (soulte) that buys the option?', choices: ['The vanilla rates book', 'Treasury', 'The client'], correct: 0, why: 'The vanilla rates book receives the running floating flows from Treasury and pays them as an upfront to the exotic book.' },
    { q: 'What is an RCKI?', choices: ['A reverse convertible whose put is knock-in', 'A capital guaranteed note with a call', 'A callable rates swap'], correct: 0, why: 'A reverse convertible with a down-and-in put: the capital is at risk only if the barrier is touched.' }
  ]
});

COURSE.push({
  id: 'option-basics',
  part: 1,
  title: 'Options: definitions and no-arbitrage',
  summary: 'Calls and puts, put-call parity, intrinsic and time value, arbitrage bounds, American vs European, and the forward of a share.',
  minutes: 35,
  lessons: [
    {
      id: 'definitions',
      title: 'Calls, puts, payoffs',
      body: String.raw`
<p>An option is an asset for which the <strong>buyer pays the seller</strong> a sum at inception, the <strong>premium</strong>, and receives in return, at a future date, a positive or zero flow, the <strong>payoff</strong>, whose amount depends on the evolution of an <strong>underlying</strong> asset.</p>
<ul>
  <li>A <strong>call</strong> gives the right, not the obligation, to buy the underlying at the <strong>strike</strong> \(K\), fixed in the contract at date 0.</li>
  <li>A <strong>put</strong> gives the right, not the obligation, to sell the underlying at the strike \(K\).</li>
  <li>A <strong>European</strong> option can only be exercised at the end of the contract, the maturity (expiry) \(T\).</li>
  <li>An <strong>American</strong> option can be exercised at any time in \((0, T)\), but only once.</li>
</ul>
\[ C(S_T) = \max(S_T - K;\ 0) \qquad P(S_T) = \max(K - S_T;\ 0) \]
<p>The call is <strong>in the money</strong> (ITM) when \(S_t > K\); the put is then <strong>out of the money</strong> (OTM). When \(S_t < K\) it is the reverse. Both are <strong>at the money</strong> (ATM) when \(S_t = K\).</p>
<div class="lab" data-lab="payoffs"></div>
<p>The four elementary profiles: buying a call has slope +1 above the strike, selling a call slope −1; buying a put has slope −1 below the strike, selling a put slope +1. The buyer's loss is capped at the premium.</p>
`
    },
    {
      id: 'parity',
      title: 'Put-call parity',
      body: String.raw`
<p>On a spot underlying that pays no dividend:</p>
\[ C_t - P_t = S_t - \frac{K}{(1+r)^{T-t}} \qquad \text{or, with a continuous rate,} \qquad C_t - P_t = S_t - K e^{-r(T-t)} \]
<figure class="fig" data-fig="parity"></figure>
<details class="proof"><summary>Proof by absence of arbitrage</summary>
<p>Compare two portfolios:</p>
<ul>
  <li>Portfolio A: the call plus a zero-coupon paying \(K\) at maturity.</li>
  <li>Portfolio B: the put plus the underlying.</li>
</ul>
<p>At maturity both deliver \(\max(K, S_T)\). Neither pays an intermediate flow. With no arbitrage, two portfolios with the same terminal value and no intermediate flows have the same value at every \(t\): \(C_t + K e^{-r(T-t)} = P_t + S_t\).</p>
</details>
<div class="desk-note"><strong>On the desk.</strong> Parity is model-free. It is why a call and a put of the same strike and maturity have the <em>same implied volatility</em> (module 6), and why "call minus put equals forward" is the first sanity check on any pricer.</div>
`
    },
    {
      id: 'intrinsic',
      title: 'Intrinsic value and time value',
      body: String.raw`
<p>The <strong>intrinsic value</strong> VI is what the option would be worth if it expired now:</p>
\[ VI(t) = \max(S_t - K;\ 0)\ \text{for a call} \qquad VI(t) = \max(K - S_t;\ 0)\ \text{for a put} \]
<p>The <strong>time value</strong> VT is the premium minus the intrinsic value, so by definition</p>
\[ O_t = VI(t) + VT(t) \]
<p>The time value captures the <em>potential for appreciation</em>: the chance that the underlying rises (call) or falls (put) between \(t\) and \(T\). It is largest at the money. You would expect it to be always positive, the option being worth more the longer it lives. That is true <strong>except for deep in-the-money European puts</strong>: see the next lesson.</p>
<figure class="fig" data-fig="time-value"></figure>

`
    },
    {
      id: 'bounds',
      title: 'No-arbitrage bounds',
      body: String.raw`
<p>An <strong>arbitrage</strong> is a trade that needs no initial outlay and produces positive flows with strictly positive probability (and never negative ones).</p>

<h4>Lower bounds of European premiums</h4>
\[ C_t \ge 0 \qquad P_t \ge 0 \qquad C_t \ge S_t - K e^{-r(T-t)} \qquad P_t \ge K e^{-r(T-t)} - S_t \]
<ul>
  <li>Positivity follows from no arbitrage, since the payoffs are positive or zero. You can also see it as a discounted expectation of flows that are zero or positive, weighted by probabilities that are positive or zero.</li>
  <li>The two other bounds follow from parity plus positivity of the call and the put.</li>
  <li>We admit that \(P(S_t) \to 0\) when \(S_t \to \infty\). So the call premium tends asymptotically to the half-line of slope 1 starting at \(K e^{-r(T-t)}\): \(C_t - (S_t - K e^{-r(T-t)}) = P_t \to 0\).</li>
</ul>

<h4>Zero is absorbing</h4>
<p>If \(S_t = 0\) at some date, all future values are zero. Otherwise, buying the underlying for free at \(t\) and selling it later at a price that is never negative and possibly positive would be an arbitrage. Hence</p>
\[ S_t = 0 \Rightarrow C_t = 0 \qquad S_t = 0 \Rightarrow P_t = K e^{-r(T-t)} \]
<p>So the put curve starts at \(K e^{-r(T-t)}\), strictly below \(K\) on the vertical axis, and crosses the intrinsic value \(K - S\) at a strictly positive \(S_t\). <strong>The time value of a deep ITM European put is negative.</strong></p>
<div class="lab" data-lab="put-time-value"></div>

<h4>Bounds on American options</h4>
\[ S \ge C_a \ge \max(S - K, 0) \qquad K \ge P_a \ge \max(K - S, 0) \]
<ul>
  <li>If \(C_a < S - K\): buy the call and exercise immediately for an instant gain.</li>
  <li>If \(C_a > S\): buy the share and sell the call. You pocket a positive net cash flow; if the call is exercised you receive \(K > 0\) for the share you deliver, otherwise you keep a share worth \(S \ge 0\).</li>
  <li>Same argument for \(P_a \ge \max(K - S, 0)\).</li>
  <li>If \(P_a > K\): sell the put and invest the proceeds (more than \(K\)) at the money market rate. You win even if exercised: you pay \(K\) out of the invested capital and receive \(S\).</li>
</ul>
`
    },
    {
      id: 'american',
      title: 'American vs European',
      body: String.raw`
<p>For an underlying that pays nothing before maturity:</p>
\[ C_a = C \qquad P_a > P \]
<p><strong>The American call is worth the European call.</strong> By parity, at any date</p>
\[ C_{a,t} \ge C_t = P_t + S_t - K e^{-r(T-t)} > S_t - K \]
<p>The call's time value is always strictly positive, so you should never exercise it early: the American feature is worthless and \(C_a = C\).</p>
<p><strong>The American put is worth more.</strong> A deep ITM put has a negative time value: \(C\) is then close to zero and \(P \approx K e^{-r(T-t)} - S_t < K - S_t\). The American put, which can be exercised at any moment, is always worth \(P_a > K - S_t\). So \(P_a > P\). The difference, the value of the early exercise right, grows the deeper the put is in the money.</p>
<p>Likewise, <strong>with zero interest rates the American put is worth the European put</strong>: the put's time value is then always positive and there is no reason to exercise early.</p>
<figure class="fig" data-fig="early-exercise"></figure>
<div class="desk-note"><strong>On the desk.</strong> Classic question: "When would you exercise an American put early?" Deep in the money, when the interest you earn on \(K\) received now beats the remaining optionality. With zero rates, never. Module 9 prices it with Longstaff-Schwartz.</div>
`
    },
    {
      id: 'forward',
      title: 'Spot and forward',
      body: String.raw`
<p>For a share, the forward is the spot grown at its rate of return (the risk-free rate \(r\) in the Black-Scholes world), adjusted for the dividend rate \(D\) and the repo rate.</p>
<details class="proof" open><summary>Cash-and-carry argument</summary>
<ol class="steps">
  <li>At \(t\), with zero initial outlay: borrow the share at the repo rate and sell it short. Cash in \(S_t\) and invest it at the risk-free rate. At the same time, buy the forward \(F\).</li>
  <li>At maturity: pay \(F\) (agreed at \(t\)), receive the share and close the short. The invested cash has become \(S_t e^{(r - D - \text{repo})(T-t)}\).</li>
  <li>The initial flow is zero, so with no arbitrage the final flow must be zero: \(-F + S_t e^{(r - D - \text{repo})(T-t)} = 0\).</li>
</ol>
</details>
\[ F = S_t\, e^{(r - D - \text{repo})(T-t)} \]
<p>In the classic Black-Scholes formula, \(D = 0\) and repo \(= 0\).</p>
<div class="lab" data-lab="forward"></div>
<div class="desk-note"><strong>On the desk.</strong> Higher dividends or higher repo lower the forward: calls get cheaper, puts dearer. Whoever is short delta (long puts) is <em>long dividends and long repo</em>. That is exactly the autocall desk's position in module 9.</div>
`
    }
  ],
  drills: [
    { q: 'Prove put-call parity in two lines.',
      a: 'Call + ZC paying K and put + share both pay max(K, S_T) at T with no intermediate flows. No arbitrage forces equal values at every t: C + Ke^{−r(T−t)} = P + S.' },
    { q: 'Can the time value of an option be negative?',
      a: String.raw`Yes, for a deep in-the-money European put. At \(S = 0\) the put is worth \(Ke^{-rT} < K\), below its intrinsic value. Economically, you would rather have \(K\) now than at \(T\). It cannot happen for an American put, which can always be exercised.` },
    { q: 'Should you ever early-exercise an American call on a non-dividend paying stock?',
      a: String.raw`No. \(C_a \ge C = P + S - Ke^{-r(T-t)} > S - K\): the option is always worth more alive than exercised. With discrete dividends, exercising just before an ex-date can be optimal.` },
    { q: 'The repo on a stock rises. What happens to calls and puts?',
      a: String.raw`\(F = S e^{(r - D - \text{repo})T}\) falls, so calls fall and puts rise.` }
  ],
  checkpoint: [
    { q: 'S = 100, K = 100, r = 0, T = 1. The call is worth 8. The put is worth...', choices: ['8', '0', '108'], correct: 0, why: 'With r = 0 parity gives C − P = S − K = 0.' },
    { q: 'At S = 0, the European put is worth...', choices: ['K', 'K e^{−r(T−t)}', '0'], correct: 1, why: 'The share stays at 0 forever, so the put surely pays K at T, worth K discounted today.' },
    { q: 'Which statement is true for a non-dividend paying stock?', choices: ['C_a > C and P_a = P', 'C_a = C and P_a > P', 'C_a = C and P_a = P whatever the rates'], correct: 1, why: 'The call is never exercised early; the deep ITM put can be. With zero rates, P_a = P as well.' },
    { q: 'Dividends rise. The forward...', choices: ['rises', 'falls', 'is unchanged'], correct: 1, why: 'F = S e^{(r − D − repo)(T−t)}.' }
  ]
});
