// ============================================
// DESK COURSE · PART V · INTEREST RATE PRODUCTS
// ============================================
window.COURSE = window.COURSE || [];

COURSE.push({
  id: 'curves',
  part: 5,
  title: 'Rates: swaps, curve stripping and the vol cube',
  summary: 'IBOR, swaps of every kind, the swap rate formula, mono-curve and multi-curve bootstrapping, basis swaps, a EUR CSA USD curve, and the three-dimensional rates vol cube.',
  minutes: 45,
  lessons: [
    {
      id: 'ibor-swaps',
      title: 'IBOR and the swap family',
      body: String.raw`
<h4>IBOR rates</h4>
<p><strong>LIBOR</strong> is the average interbank rate at which a panel of top-credit banks is willing to lend to each other, unsecured, on the London market. The euro-area equivalent is <strong>Euribor</strong>. LIBOR came in 7 tenors (overnight to 12 months) and several currencies, and the official fixings were published once per business day around 11:45 London time by ICE Benchmark Administration. Banks and other institutions use them as <strong>benchmarks</strong>, so their moves feed into savings accounts, mortgages and loans.</p>
<div class="desk-note"><strong>Since the book:</strong> most LIBOR settings stopped being published after June 2023. They were replaced by overnight risk-free rates (SOFR in USD, SONIA in GBP, €STR in EUR, which replaced EONIA). Euribor survives. The mechanics below (forwards, stripping, basis) carry over unchanged with RFR compounding.</div>
<h4>Swaps</h4>
<p>Swaps exchange interest flows between two counterparties with <strong>no exchange of principal</strong>. Flows are computed on a principal and paid on dates fixed at inception.</p>
<dl class="greek-list">
  <dt>Standard (vanilla) swap</dt><dd>A fixed leg against a floating leg. The principal is constant, and the floating rate's tenor equals the period between floating payments. Example: a 2-year fixed 1Y / Euribor 6M swap. Every 6 months, pro rata, the buyer receives the Euribor 6M fixed 6 months before, times the principal; each year he pays a fixed rate F times the principal. Selling the swap receives fixed and pays floating.</dd>
  <dt>Amortising, accreting, roller-coaster</dt><dd>The principal decreases, increases, or goes up and down from period to period, to follow a debt schedule.</dd>
  <dt>Basis swap</dt><dd>Two floating legs, on two different rate markets (possibly different tenors) or the same market with different tenors. Example: Libor 6M vs Libor 3M. The <strong>cross-currency swap</strong> exchanges rates in two currencies.</dd>
  <dt>CMS swap</dt><dd>Two floating legs: a Libor against the swap rate of a constant-maturity swap. Example: Libor 3M vs the 10-year swap rate.</dd>
  <dt>CMT swap</dt><dd>A Euribor against the yield of a constant-maturity government bond. Example: Euribor 3M vs TEC 10 (the 10-year constant-maturity OAT yield).</dd>
</dl>
<figure class="fig" data-fig="swap-legs"></figure>
<p><strong>Deposits</strong> ("money market") are risk-free investments where profit accrues with time: loans or borrowings with interest, with a start date and a maturity when principal and interest are repaid.</p>
`
    },
    {
      id: 'swap-rate',
      title: 'The swap rate',
      body: String.raw`
<p>The swap rate is set at inception so the fixed leg equals the floating leg:</p>
\[ \text{floating leg} = \sum_{i=1}^{N}L(T_{i-1}, T_i)\,\delta_i\,DF_{T_i}, \qquad \text{fixed leg} = \sum_{j=1}^{M}\text{swap rate}\,\delta_j\,DF_{T_j} \]
<ul>
  <li>\(L(T_{i-1}, T_i)\): the floating reference rate, fixing at \(T_{i-1}\), paid at \(T_i\).</li>
  <li>\(\delta_i\): the year fraction between \(T_{i-1}\) and \(T_i\).</li>
  <li>\(DF_{T_i}\): the discount factor to \(T_i\).</li>
</ul>
<p>The forward rate is replicable with zero-coupons: \(1 + \delta_iL(T_{i-1}, T_i) = DF_{T_{i-1}}/DF_{T_i}\), so \(L\delta_iDF_{T_i} = DF_{T_{i-1}} - DF_{T_i}\). The sum <strong>telescopes</strong>, and the floating leg is worth \(DF_{T_0} - DF_{T_N} = 1 - DF_{T_N}\) for a spot-starting swap:</p>
<figure class="fig" data-fig="telescoping"></figure>
\[ \boxed{\text{Swap rate} = \frac{1 - DF_{T_N}}{\sum_{j=1}^{M}\delta_jDF_{T_j}}} \]
<p>Two consequences:</p>
<ol>
  <li>A one-period swap rate is the <strong>forward rate</strong>: the fixed rate at which you would exchange a forward rate.</li>
  <li>A swap exchanging two floating legs of <em>any</em> two tenors is worth zero, since both are \(1 - DF_{T_N}\). The floating leg's value depends only on the maturity, not on the payment frequency.</li>
</ol>
<div class="desk-note">This holds in theory. Since 2008, basis swaps (3M vs 6M, say) are worth a non-zero, though small, amount. Desks include that basis when <strong>building the curve</strong>, but not when building the rates <strong>volatility</strong>.</div>
`
    },
    {
      id: 'stripping',
      title: 'Stripping: from quotes to discount factors',
      body: String.raw`
<p>To value a future flow today you need <strong>discount factors</strong>. A curve represents them across maturities. Discount factors are not quoted directly, and the operation that turns market quotes into a discount curve is called <strong>stripping</strong>.</p>
<ul>
  <li><strong>EONIA</strong> (TJJ in French) was the average overnight lending rate on the euro interbank market (now €STR).</li>
  <li>A <strong>zero-coupon</strong> of maturity \(T_N\) pays one unit at \(T_N\) and nothing before.</li>
  <li>A <strong>forward rate</strong> applies to a future period and is rebuilt from two spot-starting zero-coupons:
  \[ \text{forward}_{t_1,t_2} = \frac{1}{t_2 - t_1}\left(\frac{DF_{t_1}}{DF_{t_2}} - 1\right) \]</li>
  <li>A <strong>FRA</strong> (forward rate agreement) is an OTC forward on a rate: it exchanges a fixed "FRA rate" against a reference rate fixed at the FRA's maturity (Libor 3M, say). <strong>Futures</strong> are the listed equivalent.</li>
  <li><strong>Bootstrapping</strong> builds the curve step by step: take liquid instruments of increasing maturities and invert their pricing formulas one by one for the next discount factor. Each step depends heavily on the earlier ones: an error in one discount factor contaminates the whole curve.</li>
</ul>
<h4>Mono-curve</h4>
<table class="c-table"><thead><tr><th>Quote</th><th>Gives</th><th>Unknowns</th></tr></thead><tbody>
<tr><td>Cash 3M</td><td>\(DF_{3M}\)</td><td>one DF, one quote</td></tr>
<tr><td>Cash 6M</td><td>\(DF_{6M}\)</td><td>one DF, one quote</td></tr>
<tr><td>FRA 6×12</td><td>\(DF_{12M}\)</td><td>one (12M), with \(DF_{6M}\) known</td></tr>
<tr><td>Swap 2Y</td><td>\(DF_{2Y}\)</td><td>two: \(DF_{2Y}\) and \(DF_{18M}\); \(DF_{18M}\) is interpolated from \(DF_{2Y}\) and the last known DF, leaving one</td></tr>
</tbody></table>
<h4>The equations</h4>
<p><strong>Deposit:</strong> \(DF_{T_i} = \dfrac{DF_{spot}}{1 + R_{T_i}\delta_{T_i}}\), with \(R_{T_i}\) the deposit rate and \(\delta\) the fraction from its start to \(T_i\).</p>
<p><strong>Swap:</strong> the fixed leg is \(\sum_{i=1}^{N}C_N\delta_iDF_{T_i}\) and the floating leg \(\sum L(T_{i-1}, T_i)\delta_iDF_{T_i} = DF_{spot} - DF_{T_N}\). Equating:</p>
\[ DF_{T_N} = \frac{DF_{spot} - C_N\sum_{i=1}^{N-1}DF_{T_i}\delta_i}{1 + C_N\delta_N} \]
<div class="lab" data-lab="bootstrap"></div>
`
    },
    {
      id: 'multi-curve',
      title: 'Multi-curve, basis swaps and collateral',
      body: String.raw`
<p>After the crisis, each tenor's instruments have their own dynamics. The multi-curve approach:</p>
<ol>
  <li>Build a <strong>discount curve</strong> as above, used only to discount flows in its currency.</li>
  <li>If collateral is in another currency, adjust the discount curve using <strong>cross-currency basis swaps</strong>.</li>
  <li>Pick instruments matching the chosen tenor.</li>
  <li>Build from them an <strong>estimation (projection) curve</strong>, used only to project forward rates of that tenor.</li>
  <li>Value products with both curves: discount and estimation.</li>
</ol>
<p>This captures the gaps between tenors and gives more coherent curves than mono-curve. But many curves hang on the discount curve, so it must be built with the right instruments, and overlapping maturities must be chosen to match the curve sought.</p>
<h4>CIM basis swap</h4>
<p>Both legs float (3M and 6M, say). The quote is a <strong>spread</strong> added to one leg to equate both. For 3M vs 6M + spread:</p>
\[ JV_{3M} = \sum_{i=1}^{N'}\delta'_iFwd_{3M}(T_{i-1}, T_i)DF_{T_i}, \qquad JV_{6M} = \sum_{i=1}^{N}\delta_i\left(Fwd_{6M}(T_{i-1}, T_i) + spd\right)DF_{T_i} \]
<p>with \(Fwd_{3M}(T_{i-1}, T_i) = \left(\dfrac{DF'_{T_{i-1}}}{DF'_{T_i}} - 1\right)\dfrac{1}{\delta'_i}\), where \(DF'\) is the 3M <em>estimation</em> discount factor. Only the last 3M term involves the unknown \(DF'_{T_N}\), so equating the legs gives the 3M forward curve:</p>
\[ DF'_{T_N} = \frac{DF_{T_N}\times DF'_{T_{N-1}}}{DF_{T_N} + \sum_{i=1}^{N}\delta_i\left(Fwd_{6M}(T_{i-1}, T_i) + spd\right)DF_{T_i} - \sum_{i=1}^{N'-1}\delta'_iFwd_{3M}(T_{i-1}, T_i)DF_{T_i}} \]
<p>(\(\delta_i\) are 6M fractions, \(\delta'_i\) 3M fractions, \(spd\) the basis spread for maturity \(T_N\).)</p>
<h4>Example: the EUR CSA USD curve</h4>
<p>To discount a EUR deal collateralised in USD, the stripper builds, in order:</p>
<figure class="fig" data-fig="curve-dag"></figure>
<ol>
  <li>EUR discount curve from cash, futures and collateralised swaps.</li>
  <li>EUR estimation curve from cash, futures and CIM 6M/EONIA basis swaps.</li>
  <li>USD discount curve from cash, futures and collateralised swaps.</li>
  <li>USD estimation curve from cash, futures and uncollateralised 3M swaps.</li>
  <li>EUR CSA USD, from cross-currency swaps collateralised in USD:</li>
</ol>
\[ \sum_{i=1}^{N}\delta_i\Big(\underbrace{Fwd_{6M}^{EUR}(T_{i-1}, T_i)}_{\text{EUR fwd 6M}} + \underbrace{spd_{market}}_{\text{XCCY spread}}\Big)\underbrace{DF^{EUR}_{T_i}}_{\text{unknown}} = \sum_{j=1}^{2N}\delta'_j\underbrace{Fwd_{3M}^{USD}(T_{j-1}, T_j)}_{\text{USD fwd 3M}}\underbrace{DF^{USD}_{T_j}}_{\text{USD discount}} \]
`
    },
    {
      id: 'vol-cube',
      title: 'The rates volatility cube',
      body: String.raw`
<p>The liquid rates options are <strong>caps, floors and swaptions</strong>.</p>
<ul>
  <li><strong>Caplets</strong> are calls on a reference rate (Libor 3M USD, say); a cap is a strip of caplets with different maturities. <strong>Floorlets</strong> are puts; a floor is a strip of floorlets.</li>
  <li>A <strong>swaption</strong> is an OTC option to enter a swap: payer for a call swaption, receiver for a put swaption.</li>
</ul>
<p>Caps and floors give the vol of the reference rate at different maturities, for each tenor up to 1Y (3M, 6M...). Swaptions give the vol of the swap rate, seen as a future rate whose tenor is the swap's maturity.</p>
<p>The cube is <strong>three-dimensional</strong>: unlike equity vol (strike × maturity), rates vol also depends on the <strong>tenor</strong> of the reference rate. For each strike, a matrix of option maturity × tenor:</p>
<div class="lab" data-lab="vol-cube"></div>
<p>As with equities, models are calibrated to reprice the quoted vanillas. Few rates models can calibrate the whole cube (it would take many degrees of freedom and long compute times). In practice desks calibrate a <strong>slice</strong>:</p>
<ul>
  <li><strong>One column of a tenor under 1Y</strong>, per strike: to calibrate the smile of a reference rate with that tenor. Need: products depending on that rate's smile, an American on USD Libor 3M say.</li>
  <li><strong>An anti-diagonal</strong>: swap rates whose tenor shrinks as maturity grows. Need: <strong>callables</strong>, valuing the option to enter the reverse swap at each call date (co-terminal swaptions).</li>
  <li><strong>One column of a tenor above 1Y</strong>, per strike: the smile of a fixed-tenor swap rate. Need: <strong>CMS</strong>.</li>
</ul>
`
    }
  ],
  drills: [
    { q: 'Derive the par swap rate.', a: String.raw`Floating leg: \(\sum L_i\delta_iDF_i = \sum(DF_{i-1} - DF_i) = 1 - DF_N\). Fixed leg: \(S\sum\delta_jDF_j\). Equate: \(S = (1 - DF_N)/\text{annuity}\).` },
    { q: 'Why should a 3M vs 6M basis swap be worth zero, and why is it not?', a: 'In a single-curve world both floating legs are worth 1 − DF_N. Since 2008, 6M lending carries more credit and liquidity risk than rolling 3M, so the 6M leg pays more and a positive spread is quoted. That is why desks build one estimation curve per tenor.' },
    { q: 'Bootstrap: cash 6M at 3% (δ = 0.5), then FRA 6×12 at 3.4%. Find DF6M and DF12M.', a: String.raw`\(DF_{6M} = 1/(1 + 0.03\times0.5) = 0.98522\). \(DF_{12M} = DF_{6M}/(1 + 0.034\times0.5) = 0.96875\).` },
    { q: 'Which slice of the vol cube do you calibrate for a Bermudan swaption / callable?', a: 'The co-terminal anti-diagonal: the swaptions exercisable at each call date into the remaining swap to final maturity. For CMS, use a column of fixed tenor > 1Y. For caps on Libor 3M, use the 3M column.' },
    { q: 'What do the discount curve and the estimation curve each do?', a: 'The discount curve (set by the collateral / CSA: OIS for cash collateral in the same currency) turns future cash flows into PV. The estimation curve of a tenor projects the forward fixings of that index. A swap\'s floating leg uses both.' }
  ],
  checkpoint: [
    { q: 'A one-period swap rate equals...', choices: ['the forward rate', 'the zero-coupon yield', 'the par yield of a 1Y bond'], correct: 0, why: 'One period: S = (DF0 − DF1)/(δ·DF1).' },
    { q: 'A floating leg\'s value (single curve) depends on...', choices: ['its payment frequency', 'only its maturity', 'the fixed rate'], correct: 1, why: 'Telescoping: 1 − DF_N.' },
    { q: 'The rates vol cube\'s three axes are...', choices: ['strike, maturity, tenor', 'strike, maturity, currency', 'spot, vol, time'], correct: 0, why: 'Tenor is the extra rates dimension.' },
    { q: 'Callables are calibrated on...', choices: ['a column of short tenor', 'an anti-diagonal', 'the ATM row'], correct: 1, why: 'Co-terminal swaptions: tenor shrinks as expiry grows.' }
  ]
});

COURSE.push({
  id: 'rates-models',
  part: 5,
  title: 'Rates models: Hull-White, numeraires, CMS',
  summary: 'Hull-White short rate and its closed-form zero-coupon, Girsanov and the risk premium, forward measures, payment-delay convexity, swaptions under the annuity measure, mapping, and the static replication of a CMS caplet.',
  minutes: 60,
  lessons: [
    {
      id: 'hull-white',
      title: 'Hull-White',
      body: String.raw`
<p>Hull-White models the short rate:</p>
\[ dr_t = (\theta_t - ar_t)\,dt + \sigma\,dW_t \]
<ul>
  <li>\(\theta_t\): a deterministic function of time; \(\theta_t/a\) is the long-term level of the short rate.</li>
  <li>\(a\): the mean-reversion speed.</li>
  <li>\(\sigma\): the short-rate volatility.</li>
</ul>
<p>The short rate is pulled toward \(\theta/a\) at speed \(a\). Itô on \(r_te^{at}\): \(d(r_te^{at}) = e^{at}(dr_t + ar_t\,dt) = e^{at}(\theta\,dt + \sigma\,dW_t)\). For constant \(\theta\):</p>
\[ r_t = e^{-at}r_0 + \frac\theta a\left(1 - e^{-at}\right) + \sigma e^{-at}\int_0^te^{as}\,dW_s \]
<p>and by the Itô isometry,</p>
\[ \mathbb{E}(r_t) = e^{-at}r_0 + \frac\theta a\left(1 - e^{-at}\right), \qquad \text{Var}(r_t) = \frac{\sigma^2}{2a}\left(1 - e^{-2at}\right) \xrightarrow[t\to\infty]{} \frac{\sigma^2}{2a} \]
<p>The diffusion is <strong>normal</strong>, so the short rate can go negative. In practice, when the rate is small its vol is small too, and mean reversion pulls it back up. (Negative rates were long thought impossible; banks in several countries have since traded at negative rates.)</p>
<div class="lab" data-lab="hull-white"></div>
<h4>Zero-coupon in closed form</h4>
\[ ZC(t, T) = \mathbb{E}^{\mathbb{Q}}\left[\exp\left(-\int_t^Tr_s\,ds\right)\Big|\ \mathcal{F}_t\right] \]
<p>The integral of \(r\) is Gaussian, so with \(\mathbb{E}[e^X] = e^{\mathbb{E}X + \frac12\text{Var}X}\):</p>
\[ ZC(t, T) = A(t, T)\exp\left(-r_tB(t, T)\right), \qquad B(t, T) = \frac1a\left(1 - e^{-a(T-t)}\right) \]
\[ A(t, T) = \exp\left[-\int_t^T\theta_sB(s, T)\,ds + \frac{\sigma^2}{2a^2}\left(T - t - B(t, T)\right) - \frac{\sigma^2}{4a}B(t, T)^2\right] \]
<h4>Swap and forward</h4>
<p>From the zero-coupon, the forward Libor is replicated by two zero-coupons (or one forward zero-coupon):</p>
\[ \mathbb{E}^{\mathbb{Q}^{T_i}}\left[\text{Libor}(T_{i-1}, T_i)\right] = \frac{1}{\delta(T_i - T_{i-1})}\left(\frac{1}{ZC(T_{i-1}, T_i)} - 1\right) \]
<p>and by static replication the swap rate equating both legs is</p>
\[ \text{swap rate} = \frac{\sum_{i=1}^{N}\left(\dfrac{1}{ZC(T_{i-1}, T_i)} - 1\right)DF_{T_i}}{\sum_{i=1}^{N}\delta_iDF_{T_i}} \]
<p>where \(ZC(T_{i-1}, T_i)\) is the forward zero-coupon and the \(DF_{T_i}\) come from today's curve and do not depend on \(r_t\). The forward zero-coupon prices virtually every non-optional vanilla.</p>
`
    },
    {
      id: 'girsanov',
      title: 'Girsanov and the market price of risk',
      body: String.raw`
<p>Let \(\mathbb{P}\) be the historical measure and \(X_t\) a continuous local martingale. Its stochastic exponential</p>
\[ Z_t = \exp\left(X_t - \frac12\langle X\rangle_t\right), \qquad dZ_t = Z_t\,dX_t \]
<p>is a strictly positive local martingale (a true martingale under <strong>Novikov</strong>'s condition). It defines a measure \(\mathbb{Q}\) equivalent to \(\mathbb{P}\) on \(\mathcal{F}_t\) through the Radon-Nikodym density \(d\mathbb{Q}/d\mathbb{P} = Z_t\). Then:</p>
<ul>
  <li>\(\mathbb{E}^{\mathbb{Q}}(f(S_T)) = \mathbb{E}^{\mathbb{P}}\left(f(S_T)\dfrac{d\mathbb{Q}}{d\mathbb{P}}\right)\);</li>
  <li>if \(Y_t\) is a local martingale (resp. Brownian motion) under \(\mathbb{P}\), then \(Y_t - \langle Y, X\rangle_t\) is a local martingale (resp. Brownian motion) under \(\mathbb{Q}\).</li>
</ul>
<h4>Gaussian case</h4>
<p>In Black-Scholes, \(S_T = S_0\exp\left((\mu - \frac12\sigma^2)T + \sigma W_T\right)\). Girsanov with \(X_t = -\frac{\mu - r}{\sigma}W_t\) gives the risk-neutral measure, where the asset returns \(r\):</p>
\[ \frac{d\mathbb{Q}}{d\mathbb{P}} = Z_T = \exp\left(-\frac{\mu - r}{\sigma}W_T - \frac12\left(\frac{\mu - r}{\sigma}\right)^2T\right), \quad \mathbb{E}(Z_T) = 1 \]
\[ S_T = S_0\exp\left((r - \tfrac12\sigma^2)T + \sigma\widehat W_T\right), \qquad \widehat W_T = W_T + \frac{\mu - r}{\sigma}T \]
<p>\(\widehat W\) is a \(\mathbb{Q}\)-Brownian motion, since \((\mu - \frac12\sigma^2)T + \sigma W_T = (r - \frac12\sigma^2)T + \sigma\widehat W_T\). (Proof: check \(\mathbb{E}^{\mathbb{P}}(f(S_T)) = \mathbb{E}^{\mathbb{Q}}(f(\tilde S_T))\) for all \(f\) using the densities.)</p>
<figure class="fig" data-fig="girsanov"></figure>
<h4>General case: one price of risk per source of risk</h4>
<p>If \(\frac{dS_t}{S_t} = \mu_t\,dt + \langle\sigma_t, dW_t\rangle\), absence of arbitrage implies a unique risk-premium process \(\lambda_t\) with \(\mu_t = r_t + \langle\lambda_t, \sigma_t\rangle\), and</p>
\[ \frac{dS_t}{S_t} = r_t\,dt + \langle\sigma_t, (dW_t + \lambda_t\,dt)\rangle \]
<details class="proof"><summary>Why λ is unique</summary>
<p>Take two assets driven by the same Brownian motion. The portfolio holding \(\sigma_2S_2\) of \(S_1\) and \(-\sigma_1S_1\) of \(S_2\) is locally riskless:</p>
\[ dP = \sigma_2S_2\,dS_1 - \sigma_1S_1\,dS_2 = S_1S_2(\mu_1\sigma_2 - \mu_2\sigma_1)\,dt \]
<p>Its value \(P = S_1S_2(\sigma_2 - \sigma_1)\) must earn \(r\): \(\mu_1\sigma_2 - \mu_2\sigma_1 = r(\sigma_2 - \sigma_1)\), so</p>
\[ \lambda = \frac{\mu_1 - r}{\sigma_1} = \frac{\mu_2 - r}{\sigma_2} \]
</details>
<p>The change of measure is \(\dfrac{d\mathbb{Q}}{d\mathbb{P}} = \exp\left(-\int_0^t\lambda_s\,dW_s - \frac12\int_0^t\|\lambda_s\|^2\,ds\right)\). Find it by matching Brownians: \(W_t\) is \(\mathbb{P}\)-Brownian and you want \(W_t + \int_0^t\lambda_s\,ds\) to be \(\mathbb{Q}\)-Brownian. <strong>Conclusion:</strong> there is one risk-neutral measure under which all assets return \(r_t\).</p>
`
    },
    {
      id: 'numeraire',
      title: 'Change of numeraire and forward measures',
      body: String.raw`
<p>Prices are expressed in a monetary reference (euros of the date considered). That choice is arbitrary, and self-financing and arbitrage must be invariant under it. A <strong>numeraire</strong> is a monetary reference whose euro value is an adapted, strictly positive, continuous Itô process.</p>
<p>Let rates be stochastic, with \(\dfrac{dZC(t, T)}{ZC(t, T)} = r_t\,dt + \Gamma(t, T)\,dW_t\) and \(ZC(t, T) = \mathbb{E}^{\mathbb{Q}}\left[e^{-\int_t^Tr_s\,ds}\mid\mathcal{F}_t\right]\):</p>
\[ ZC(t, T) = ZC(0, T)\exp\left(\int_0^tr_s\,ds + \int_0^t\Gamma(s, T)\,dW_s - \frac12\int_0^t\Gamma^2(s, T)\,ds\right) \]
<p>A random flow paid at \(T\) is worth \(\text{price}_t = \mathbb{E}^{\mathbb{Q}}\left(e^{-\int_t^Tr_s\,ds}\text{Flux}_T\mid\mathcal{F}_t\right)\): in general you must model the correlation between rates and the flow. The forward price is</p>
\[ \text{price}_T = \frac{\text{price}_t}{ZC(t, T)} = \frac{\mathbb{E}^{\mathbb{Q}}\left(e^{-\int_t^Tr_s\,ds}\text{Flux}_T\right)}{\mathbb{E}^{\mathbb{Q}}\left(e^{-\int_t^Tr_s\,ds}\right)} \]
<p>The <strong>forward measure</strong> \(\mathbb{Q}^T\) makes it a plain expectation, \(\text{price}_T = \mathbb{E}^{\mathbb{Q}^T}(\text{Flux}_T)\). Apply Girsanov with</p>
\[ \frac{d\mathbb{Q}^T}{d\mathbb{Q}}\Big|_{\mathcal{F}_t} = \frac{ZC(t, T)}{ZC(0, T)e^{\int_0^tr_s\,ds}} = \exp\left(\int_0^t\Gamma(s, T)\,dW_s - \frac12\int_0^t\Gamma^2(s, T)\,ds\right) \]
<p>and \(dW_t^T = dW_t - \Gamma(t, T)\,dt\) is a \(\mathbb{Q}^T\)-Brownian motion. \(\mathbb{Q}^T\) is the measure attached to money at \(T\) as numeraire, worth \(ZC(t, T)\) at \(t\). In general, for a numeraire \(N\) (with \(B_T = e^{\int_0^Tr_s\,ds}\) the bank account, numeraire of \(\mathbb{Q}\)):</p>
\[ \frac{d\mathbb{Q}^N}{d\mathbb{Q}} = \frac{N_T}{N_0B_T}, \qquad \mathbb{E}^{\mathbb{Q}}\left(\frac{\text{Flux}_T}{B_T}\right) = N_0\,\mathbb{E}^{\mathbb{Q}^N}\left(\frac{\text{Flux}_T}{N_T}\right) = \mathbb{E}^{\mathbb{Q}^N}\left(\frac{\text{Flux}_T}{B_T}\frac{d\mathbb{Q}}{d\mathbb{Q}^N}\right) \]
<figure class="fig" data-fig="numeraire-map"></figure>

`
    },
    {
      id: 'convexity',
      title: 'Payment-delay convexity and swaptions',
      body: String.raw`
<h4>Paying later than you observe</h4>
<p>Often a flow is observed at \(T\) but paid at \(T_p\): \(\text{price}_t = ZC(t, T_p)\,\mathbb{E}^{\mathbb{Q}^{T_p}}(\text{Flux}_T)\). But the flow is usually computable only under its natural measure \(\mathbb{Q}^T\). Change measure from \(T\) to \(T_p\) (densities on \(\mathcal{F}_T\)):</p>
<figure class="fig" data-fig="payment-delay"></figure>
\[ \frac{d\mathbb{Q}^{T_p}}{d\mathbb{Q}^T} = ZC(T, T_p)\frac{ZC(0, T)}{ZC(0, T_p)} = \exp\left(\int_0^T(\Gamma(s, T_p) - \Gamma(s, T))\,dW_s^T - \frac12\int_0^T(\Gamma(s, T_p) - \Gamma(s, T))^2\,ds\right) \]
\[ \begin{aligned} \mathbb{E}^{\mathbb{Q}^T}(\text{Flux}_T) &= \mathbb{E}^{\mathbb{Q}^{T_p}}\left(\text{Flux}_T\frac{d\mathbb{Q}^T}{d\mathbb{Q}^{T_p}}\right) = \frac{ZC(0, T_p)}{ZC(0, T)}\mathbb{E}^{\mathbb{Q}^{T_p}}\left(\text{Flux}_T/ZC(T, T_p)\right)\\ &= \frac{ZC(0, T_p)}{ZC(0, T)}\mathbb{E}^{\mathbb{Q}^{T_p}}\left(\text{Flux}_T(1 + (T_p - T)L(T, T_p))\right)\\ &= \mathbb{E}^{\mathbb{Q}^{T_p}}(\text{Flux}_T) + \frac{ZC(0, T_p)}{ZC(0, T)}\text{Cov}^{\mathbb{Q}^{T_p}}\left(\text{Flux}_T, (T_p - T)L(T, T_p)\right) \end{aligned} \]
<p>The last line uses that the forward Libor is a \(\mathbb{Q}^{T_p}\)-martingale: \(\frac{ZC(0, T_p)}{ZC(0, T)}\left(1 + (T_p - T)\mathbb{E}^{\mathbb{Q}^{T_p}}L(T, T_p)\right) = 1\). Hence</p>
\[ \text{price} = ZC(0, T_p)\,\mathbb{E}^{\mathbb{Q}^T}(\text{Flux}_T) - \frac{ZC(0, T_p)^2}{ZC(0, T)}\text{Cov}^{\mathbb{Q}^{T_p}}\left(\text{Flux}_T, (T_p - T)L(T, T_p)\right) \]
<p>The second term is the <strong>payment convexity adjustment</strong>. With deterministic rates it vanishes, hence the name: it comes from volatility.</p>
<h4>Swaptions and the annuity measure</h4>
<p>A European swaption lets its holder enter, at maturity \(T\), a fixed-vs-floating swap with preset tenor and fixed rate:</p>
\[ \text{price}_t = ZC(t, T)\,\mathbb{E}^{\mathbb{Q}^T}\left(\sum_{i=1}^{N}ZC(T, T_i)\delta_i(\text{swapRate}_T - K)^+\right) = ZC(t, T)\,\mathbb{E}^{\mathbb{Q}^T}\left(BPV_{T,T_N}(\text{swapRate}_T - K)^+\right) \]
<p>with \(BPV_{T,T_N} = \sum_{i=1}^{N}ZC(T, T_i)\delta_i\) and \(\text{swapRate}_T = \dfrac{1 - ZC(T, T_N)}{BPV_{T,T_N}}\). Define \(\mathbb{Q}^{BPV}\) by \(\dfrac{d\mathbb{Q}^{BPV}}{d\mathbb{Q}^T} = \dfrac{BPV_{T,T_N}}{\mathbb{E}^{\mathbb{Q}^T}(BPV_{T,T_N}\mid\mathcal{F}_t)}\). Then</p>
\[ \text{price}_t = ZC(t, T)\,\mathbb{E}^{\mathbb{Q}^T}(BPV_{T,T_N}\mid\mathcal{F}_t)\,\mathbb{E}^{\mathbb{Q}^{BPV}}\left((\text{swapRate}_T - K)^+\right) = BPV_t\,\mathbb{E}^{\mathbb{Q}^{BPV}}\left((\text{swapRate}_T - K)^+\right) \]
<p>where \(BPV_t = \sum_i\delta_iZC(t, T_i)\) is the annuity seen from \(t\). The forward swap rate is a <strong>martingale under \(\mathbb{Q}^{BPV}\)</strong>, so you can give it lognormal dynamics and use Black-Scholes (Black's formula) for swaptions.</p>
<details class="proof"><summary>Martingale property</summary>
<p>For \(t \le s \le T\), using \(\mathbb{E}^{\mathbb{Q}^T}(X\mid\mathcal{F}_s) = \mathbb{E}^{\mathbb{Q}}(XD_{s,T}\mid\mathcal{F}_s)/ZC(s, T)\):</p>
\[ \mathbb{E}^{\mathbb{Q}^{BPV}}(\text{swapRate}_T\mid\mathcal{F}_s) = \frac{\mathbb{E}^{\mathbb{Q}^T}(1 - ZC(T, T_N)\mid\mathcal{F}_s)}{\mathbb{E}^{\mathbb{Q}^T}(BPV_{T,T_N}\mid\mathcal{F}_s)} = \frac{1 - \frac{ZC(s, T_N)}{ZC(s, T)}}{\frac{BPV_s}{ZC(s, T)}} = \frac{ZC(s, T) - ZC(s, T_N)}{BPV_s} = \text{swapRate}_s \]
</details>
`
    },
    {
      id: 'mapping',
      title: 'Mapping',
      body: String.raw`
<p><strong>Mapping</strong> reproduces exactly the law of a given fixing, whatever the pricing model. Take a one-factor model \(X_t\) with a model law, and a market observable \(S_t\) whose market law is known. From put and call prices you get the density / CDF (compute second derivatives numerically and interpolate). Then set</p>
\[ S_t = F_{S,market}^{-1}\left(F_{X,model}(X_t)\right) \]
<p>\(S_t\) follows the market law, because \(F_{X,model}(X_t)\) is uniform on \([0, 1]\).</p>
<div class="desk-note"><strong>Limit:</strong> mapping recovers the exact law of \(S_t\) at <em>one</em> date. It cannot price path-dependent products, which depend on the path and on the joint law of two fixings \(S_t\) and \(S_s\).</div>
<p><strong>Need.</strong> Take a callable swap with digital coupons on a Libor. The model vol must be calibrated on an <strong>anti-diagonal</strong> of the cube to value the option to enter the reverse swap at each call date. But then the model ignores the Libor's own law (its smile) and may misprice the coupons. Mapping prices the coupons correctly while keeping a model that handles the callability.</p>
<div class="lab" data-lab="mapping"></div>
`
    },
    {
      id: 'static-replication',
      title: 'Static replication and the CMS caplet',
      body: String.raw`
<p>Exotics have complex payoffs. Static replication avoids heavy closed forms by finding a portfolio of liquid vanillas worth about the same.</p>
<h4>Carr-Madan</h4>
<p>For a European payoff \(f(X_T)\) with \(f\) twice differentiable, for any \(K \ge 0\):</p>
\[ f(X_T) = f(K) + f'(K)(X_T - K) + \int_0^Kf''(u)(u - X_T)^+\,du + \int_K^\infty f''(u)(X_T - u)^+\,du \]
<p>A Taylor expansion with integral remainder. It replicates any European derivative with <strong>\(f(K)\) zero-coupons, \(f'(K)\) forwards, \(f''(u)\,du\) calls of strikes \(u > K\) and \(f''(u)\,du\) puts of strikes \(u < K\)</strong>.</p>
<details class="proof"><summary>Proof by two integrations by parts</summary>
<p>With \(P(u), C(u)\) undiscounted put and call prices and \(\partial^2P/\partial u^2 = \partial^2C/\partial u^2 = \) density, take \(K\) = forward:</p>
\[ \mathbb{E}[f(X_T)] = \int_0^Kf(u)\frac{\partial^2P}{\partial u^2}du + \int_K^\infty f(u)\frac{\partial^2C}{\partial u^2}du \]
<p>First integration by parts:</p>
\[ \mathbb{E}[f(X_T)] = \left[f(u)\frac{\partial P}{\partial u}\right]_0^K - \int_0^Kf'(u)\frac{\partial P}{\partial u}du + \left[f(u)\frac{\partial C}{\partial u}\right]_K^\infty - \int_K^\infty f'(u)\frac{\partial C}{\partial u}du \]
<p>Since \(\frac{\partial P}{\partial u}(K) - \frac{\partial C}{\partial u}(K) = \mathbb{P}(X_T \le K) + \mathbb{P}(X_T > K) = 1\), this is \(f(K) - \int_0^Kf'\frac{\partial P}{\partial u} - \int_K^\infty f'\frac{\partial C}{\partial u}\). A second integration by parts:</p>
\[ \mathbb{E}[f(X_T)] = f(K) - [f'P]_0^K - [f'C]_K^\infty + \int_0^Kf''P\,du + \int_K^\infty f''C\,du = f(K) + f'(K)(C(K) - P(K)) + \int_0^Kf''(u)P(u)\,du + \int_K^\infty f''(u)C(u)\,du \]
<p>and \(C(K) - P(K) = \mathbb{E}[X_T] - K\) by put-call parity.</p>
</details>
<h4>A general formula with two numeraires</h4>
<p>Sometimes the derivative and the replicating instruments are valued under different numeraires, and the hedge payoffs need not be exactly calls and puts. Let \(f(X_T)\) be the payoff relative to numeraire \(M(T)\). Let the hedge calls and puts of strike \(x\), relative to numeraire \(N(T)\), pay \(g(x)(X_T - x)^+\) and \(g(x)(x - X_T)^+\) (\(g\) positive and \(C^2\)), worth \(C_0(x), P_0(x)\) today. Assume \(M(T)/N(T) = \Lambda(X_T)\), with \(\Lambda\) of class \(C^2\), and set \(w(x) = f(x)\Lambda(x)/g(x)\). Then</p>
\[ V_0 = w(K)\,(\text{zero-coupon}) + w'(K)\left[C_0(K) - P_0(K)\right] + \int_0^Kw''(x)P_0(x)\,dx + \int_K^\infty w''(x)C_0(x)\,dx \]
<p>(Apply Carr-Madan to \(w\), the payoff expressed in numeraire \(N\).) The hard part is writing the numeraire ratio as a function of \(X_T\), usually done in a Gaussian model.</p>
<div class="key">Static replication is model-free in principle, but estimating the change-of-numeraire function needs a model.</div>
<h4>CMS caplet with physically settled (swapset) payer swaptions</h4>
<p>Notation: spot date 0, swap tenors \(T_0, \dots, T_n\) (start \(T_0\), payments \(T_1..T_n\)), \(\delta_i\) the fraction on \([T_i, T_{i+1}]\), \(B(t, T_i)\) the ZC, \(BPV_k(t) = \sum_{i=1}^{k}\delta_iB(t, T_i)\), \(S_t = S(t, T_0, T_n)\) the forward swap rate.</p>
<p>A CMS caplet with strike \(K\), fixed at \(T_0\) and paid at \(T_P\), pays \((S_{T_0} - K)^+\), worth \(B(T_0, T_P)(S_{T_0} - K)^+\) at \(T_0\). It differs from a payer swaption: one pays \((S - K)^+\) under the forward measure \(\mathbb{Q}^T\), the other under the swap measure \(\mathbb{Q}^{BPV}\).</p>
<p>Replicate it with payer swaptions of strikes \(K + m\Delta x\) and notionals \(N_m\), matching payoffs for every \(S_{T_0}\):</p>
\[ B(T_0, T_P)(S_{T_0} - K)^+ = BPV_n(T_0)\sum_{m=0}^{\infty}N_m(S_{T_0} - K - m\Delta x)^+ \]
<ul>
  <li>\(S_{T_0} \le K\): every swaption is OTM and the caplet pays 0. Equal.</li>
  <li>\(S_{T_0} = K + \Delta x\): \(B(T_0, T_P)\Delta x = BPV_n(T_0)N_0\Delta x\), so \(N_0 = G(K + \Delta x)\) with \(G(S) = \dfrac{B(T_0, T_P)}{BPV_n(T_0)}\) as a function of the swap rate.</li>
  <li>\(S_{T_0} = K + 2\Delta x\): \(N_1 = 2\left[G(K + 2\Delta x) - G(K + \Delta x)\right]\).</li>
  <li>In general \(N_m = (m + 1)G(K + (m + 1)\Delta x) - \sum_{j=0}^{m-1}N_j(m + 1 - j)\), and differencing twice:
  \[ N_m = (m + 1)\left[G(x_{m+1}) - G(x_m)\right] - (m - 1)\left[G(x_m) - G(x_{m-1})\right], \quad x_m = K + m\Delta x \]</li>
</ul>
<p>So \(V_0^{caplet} \approx N_0C_0(K) + \sum_{m\ge1}N_mC_0(K + m\Delta x)\). Writing \(N_m = \frac{G(x_{m+1}) - G(x_{m-1})}{2\Delta x}2\Delta x + m\frac{G(x_{m+1}) - 2G(x_m) + G(x_{m-1})}{\Delta x^2}\Delta x^2\), as \(\Delta x \to 0\), \(N_m = 2\Delta x\,G'(x_m) + (x_m - K)\Delta x\,G''(x_m) + O(\Delta x^3)\) and</p>
\[ \boxed{V_0^{caplet} = G(K)C_0(K) + \int_K^\infty\left[2G'(x) + G''(x)(x - K)\right]C_0(x)\,dx} \]
<p>To first order \(G(K) \approx B(0, T_P)/BPV(0)\). The integral is the <strong>CMS convexity</strong>: a CMS caplet is worth more than \(G\) times a swaption.</p>
<div class="lab" data-lab="cms"></div>
<h4>With cash-settled (cashset) swaptions</h4>
<p>For practical reasons counterparties often exchange at expiry the swap's PV at strike \(K\): (forward − strike) × BPV, the <strong>cash settlement</strong>. The annuity then uses the swap rate itself as discount, \(ZC(T_0, T_i) = 1/(1 + \delta S_{T_0})^i\). A cashset payer swaption pays at \(T_0\)</p>
\[ g(S_{T_0})(S_{T_0} - K)^+ = \sum_{i=1}^{n}\frac{\delta}{(1 + \delta S_{T_0})^i}(S_{T_0} - K)^+ \]
<p>with numeraire \(N(t) = B(t, T_0)\). The CMS caplet pays \(B(T_0, T_P)f(S_{T_0})\) with numeraire \(M(t) = B(t, T_P)\). This is exactly the general formula, with \(\Lambda(x) = B(T_0, T_P)/B(T_0, T_0)\) expressed as a function of the swap rate and \(w(x) = f(x)\Lambda(x)/g(x)\).</p>
`
    }
  ],
  drills: [
    { q: 'Hull-White: mean and long-run variance of the short rate?', a: String.raw`\(\mathbb{E}r_t = e^{-at}r_0 + \frac\theta a(1 - e^{-at}) \to \theta/a\); \(\text{Var}\,r_t = \frac{\sigma^2}{2a}(1 - e^{-2at}) \to \sigma^2/(2a)\). Gaussian, so negative rates are possible.` },
    { q: 'Why is a Libor forward a martingale under Q^{T_i}?', a: String.raw`\(1 + \delta L(t; T_{i-1}, T_i) = ZC(t, T_{i-1})/ZC(t, T_i)\) is a traded asset divided by the numeraire \(ZC(t, T_i)\), hence a \(\mathbb{Q}^{T_i}\)-martingale.` },
    { q: 'Why can you price a swaption with Black\'s formula?', a: 'Under the annuity measure (numeraire BPV), the forward swap rate = (ZC(T) − ZC(T_N))/BPV is a ratio of a traded asset to the numeraire, hence a martingale. Assume it is lognormal: price = BPV_t × Black(S_t, K, σ, T).' },
    { q: 'What is a convexity adjustment, in one sentence?', a: 'The difference between the expectation of a rate under the measure where it is a martingale and under the measure attached to the actual payment date. It is driven by the covariance between the rate and the discounting between the two dates, and it vanishes with deterministic rates.' },
    { q: 'Why is a CMS rate above the forward swap rate?', a: 'A CMS coupon pays the swap rate once, under the payment-date forward measure, but the swap rate is only a martingale under the annuity measure. The ratio G(S) = B(T0,TP)/BPV(S) rises with the rate: the annuity has a long duration and loses value faster than the single zero-coupon. Changing measure weights high-rate states more, so the CMS rate sits above the forward swap rate. In the replication, the weights 2G\' + G\'\'(x − K) are positive: you buy extra swaptions above the strike.' },
    { q: 'Carr-Madan: replicate f(S_T) = S_T².', a: String.raw`\(f'' = 2\): \(K^2\) ZCs + \(2K\) forwards + \(2\,du\) puts below \(K\) and \(2\,du\) calls above \(K\).` }
  ],
  checkpoint: [
    { q: 'In Hull-White, θ/a is...', choices: ['the long-run level of the short rate', 'the vol', 'the mean-reversion speed'], correct: 0, why: 'dr = (θ − ar)dt + σdW reverts to θ/a.' },
    { q: 'The numeraire of the forward measure Q^T is...', choices: ['the bank account', 'the ZC maturing at T', 'the annuity'], correct: 1, why: 'Money at T, worth ZC(t,T).' },
    { q: 'With deterministic rates, the payment convexity adjustment is...', choices: ['positive', 'zero', 'negative'], correct: 1, why: 'The covariance term vanishes.' },
    { q: 'Mapping can price...', choices: ['path-dependent payoffs', 'a fixing at one date with its exact market law', 'the whole vol cube'], correct: 1, why: 'Only marginal laws, not joint laws across dates.' },
    { q: 'In Carr-Madan, the weight on a call of strike u > K is...', choices: ['f(u)', "f'(u)", "f''(u) du"], correct: 2, why: 'Second derivative of the payoff.' }
  ]
});
