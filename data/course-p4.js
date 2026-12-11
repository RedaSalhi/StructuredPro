// ============================================
// DESK COURSE · PART IV · VOLATILITY MODELLING
// ============================================
window.COURSE = window.COURSE || [];

COURSE.push({
  id: 'var-swaps',
  part: 4,
  title: 'Variance and volatility swaps',
  summary: 'Trading pure volatility: the payoff, convexity against vol swaps, forward-start variance, static replication with a strip of options, Greeks, and pricing a vol swap by moment matching.',
  minutes: 40,
  lessons: [
    {
      id: 'payoff',
      title: 'The variance swap contract',
      body: String.raw`
<p>Variance and volatility swaps give easy, intuitive exposure to <strong>volatility alone</strong>, unlike vanilla options which also carry exposure to the underlying. A variance swap exchanges the variance realised over an observation period against a variance fixed upfront. It is used to speculate on future variance, to hedge a position's vol exposure, or to trade the spread between realised and implied variance.</p>
\[ \text{Payoff}_{varswap} = M_{varswap}\times\left(\sigma_r^2 - K^2\right) \]
<ul>
  <li>\(\sigma_r\) is the volatility realised over the life of the contract.</li>
  <li>\(K\) is the delivery price, the <strong>strike</strong>, usually chosen so the initial value is zero (no upfront flow).</li>
  <li>\(M_{varswap}\) is the notional in currency per variance point, often expressed through the vega notional: \(M_{varswap} = \dfrac{\text{Vega notional}}{2K}\). If realised variance ends one point above the strike, the holder receives \(M_{varswap}\) units of the payment currency.</li>
</ul>
<p>Realised vol is computed on a calendar of \(n\) predefined dates:</p>
\[ \sigma_r = \sqrt{\frac{252}{n-1}\sum_{i=1}^{n}\left(\ln\frac{S_i}{S_{i-1}}\right)^2} \]
<p>\(S_i\) is the price at \(t_i\), and 252 the number of business days in a year. The standard deviation is computed <strong>without subtracting the mean</strong>. The mean is negligible for most observed prices, and dropping it makes variance <strong>additive</strong>. Additivity lets you build other variance-based strategies, and value the swap after inception as realised variance to date plus variance from \(t\) to maturity.</p>
<p>A <strong>volatility swap</strong> is the same contract on realised volatility instead of variance.</p>
<figure class="fig" data-fig="varswap-legs"></figure>

`
    },
    {
      id: 'convexity',
      title: 'Convexity and forward-start variance',
      body: String.raw`
<p>The var swap is <strong>convex</strong> against the vol swap. A long var swap holder gets boosted gains and reduced losses. That costs something: the var swap strike sits slightly <strong>above</strong> the fair vol strike. It is often in line with the implied vol of a put struck at 90% of the forward, and a steeper skew amplifies the gap.</p>
<div class="lab" data-lab="varswap"></div>
<h4>Forward-start variance swaps</h4>
<p>Forward start means the product has almost no delta, gamma or theta between \(T_0\) and \(T_1\). It is <strong>pure vega</strong>: direct exposure to future volatility. Because variance is additive, forward variance is a weighted difference of two variances from \(T_0\):</p>
\[ V_{T_1,T_2} = \frac{V_{0,T_2}T_2 - V_{0,T_1}T_1}{T_2 - T_1} \]
<p>So a forward-start var swap is long \(\dfrac{T_2}{T_2 - T_1}\) of the long-dated var swap and short \(\dfrac{T_1}{T_2 - T_1}\) of the shorter one. Holding different quantities of the two creates <strong>leverage</strong>: the forward-start var swap is more volatile than a standard one.</p>
`
    },
    {
      id: 'replication',
      title: 'Replicating a var swap with vanillas',
      body: String.raw`
<p>Static replication is one of the most used valuation methods for variance swaps, because it also hedges them with a portfolio of vanilla options. Take</p>
\[ \frac{dS}{S} = \mu(t, \dots)\,dt + \sigma(t, S, \dots)\,dW \]
<p>Realised variance over \([0, T]\) is \(V = \frac1T\int_0^T\sigma^2(t, \dots)\,dt\), and the floating leg is worth \(P_0 = \mathbb{E}^{\mathbb{Q}}\left[e^{-rT}(V - K^2)\right]\). By Itô,</p>
\[ d(\ln S) = \left(\mu - \tfrac12\sigma^2\right)dt + \sigma\,dW \]
<p>Subtracting from \(dS/S\) kills the diffusion term: \(\frac{dS_t}{S_t} - d\ln S_t = \frac12\sigma^2\,dt\), hence</p>
\[ V = \frac2T\left(\int_0^T\frac{dS_t}{S_t} - \ln\frac{S_T}{S_0}\right) \]
<ul>
  <li>The first term is the P&amp;L of a dynamic strategy holding a position in the underlying worth a constant 1 euro. Its risk-neutral expectation is \(\mu T\) (\(\mu = r\) under \(\mathbb{Q}\)).</li>
  <li>The second is a static position in a contract paying the log of the final price: a <strong>log contract</strong>. It is statically replicable with vanillas (see Breeden-Litzenberger and static replication).</li>
</ul>
<p>For any \(K > 0\) (Taylor with integral remainder):</p>
\[ \log S_T = \log K + \frac{S_T - K}{K} - \int_0^K\frac{(u - S_T)^+}{u^2}du - \int_K^\infty\frac{(S_T - u)^+}{u^2}du \]
<p>Taking expectations, the log contract is a forward plus a strip of OTM puts and calls weighted by \(1/u^2\).</p>
<div class="lab" data-lab="log-strip"></div>
<h4>Price and sensitivities</h4>
<p>With \(\mathbb{E}(S_T) = \text{Forward}\), \(\mathbb{E}(u - S_T)^+ = e^{r(T-t)}\text{put}(u)\) and \(\mathbb{E}(S_T - u)^+ = e^{r(T-t)}\text{call}(u)\):</p>
\[ P_0 = e^{-r(T-t)}\left(2\mu + \frac2T\log S_t - \frac2T\log K - \frac2T\frac{\text{Forward} - K}{K} + \frac2Te^{r(T-t)}\int_0^K\frac{\text{put}(u)}{u^2}du + \frac2Te^{r(T-t)}\int_K^\infty\frac{\text{call}(u)}{u^2}du - \text{Strike}^2\right) \]
<p>With zero rates for simplicity, and Black-Scholes prices inside the integrals:</p>
\[ \int_0^K\frac{\text{put}(u)}{u^2}du + \int_K^\infty\frac{\text{call}(u)}{u^2}du = \frac{S_t - K}{K} - \ln\frac{S_t}{K} + \frac{\sigma^2(T-t)}{2} \]
<p>(Proof: appendix B of <em>Exotic Options Trading</em>. It is also a direct consequence of the log-contract replication above, since \(\mathbb{E}[-\ln S_T] = -\ln S_t + \sigma^2(T-t)/2\) when \(r = 0\).) The options part of the price is \(\frac2T\cdot\frac{\sigma^2(T-t)}{2} = \frac{\sigma^2(T-t)}{T}\), plus the variance already realised. Therefore:</p>
<div class="trio">
  <div><span class="trio-k">Theta</span>\[ -\frac{\sigma^2}{T} \]<p>Negative.</p></div>
  <div><span class="trio-k">Vega</span>\[ 2\sigma\frac{T-t}{T} \]<p>Positive, decreasing as time passes.</p></div>
  <div><span class="trio-k">Gamma</span><p>The strip of \(1/K^2\)-weighted options has constant dollar gamma: the P&amp;L accrues as \(\sigma^2\,dt\) whatever the spot.</p></div>
</div>
`
    },
    {
      id: 'vol-swap',
      title: 'Pricing a vol swap by moment matching',
      body: String.raw`
<p><strong>Moment matching</strong> approximates the target law by a simpler one with the same first two moments. Pricing a var swap (resp. vol swap) needs the expectation of realised variance (resp. volatility). Splitting the sum of squared log-returns \(z_i\) into a known past part (\(x_i\), up to \(p\)) and a stochastic future part (\(y_i\), from \(f\)):</p>
\[ \mathbb{E}(\Sigma^2) = \mathbb{E}\left(\frac{252}{n-1}\sum_{i=1}^{p}x_i^2 + \frac{252}{n-1}\sum_{i=f}^{n}y_i^2\right), \qquad \mathbb{E}\sqrt{\Sigma^2} = \mathbb{E}\sqrt{\frac{252}{n-1}\sum_{i=1}^{p}x_i^2 + \frac{252}{n-1}\sum_{i=f}^{n}y_i^2} \]
<p>Approximate the variance by a constant plus a lognormal:</p>
\[ \Sigma^2 \approx m + d\exp\left(-\frac{\nu^2}{2} + \nu N\right), \quad N \sim \mathcal{N}(0, 1), \qquad \mathbb{E}\sqrt{\Sigma^2} \approx \int_{-\infty}^{+\infty}\sqrt{m + d\exp\left(-\frac{\nu^2}{2} + \nu x\right)}\,e^{-x^2/2}\frac{dx}{\sqrt{2\pi}} \]
<p>Match the moments, using \(\mathbb{E}[e^{\nu N}] = e^{\nu^2/2}\) and \(\mathbb{E}[e^{2\nu N}] = e^{2\nu^2}\):</p>
\[ \mathbb{E}(\Sigma^2) = m + d, \qquad \text{Var}(\Sigma^2) = d^2\left(e^{\nu^2} - 1\right) \]
<p>With \(m\) fixed (for example the known past part): \(d = \mathbb{E}(\Sigma^2) - m\) and \(\nu^2 = \ln\left(1 + \dfrac{\text{Var}(\Sigma^2)}{d^2}\right)\).</p>
<div class="lab" data-lab="volswap"></div>
<div class="key">By Jensen, \(\mathbb{E}\sqrt{\Sigma^2} \le \sqrt{\mathbb{E}\Sigma^2}\): the fair vol-swap strike is <strong>below</strong> the square root of the var-swap strike. The gap is the convexity adjustment, and it grows with the vol of variance.</div>
`
    }
  ],
  drills: [
    { q: 'Why is realised variance computed without subtracting the mean?', a: 'The daily mean is negligible, and without it variance is additive across periods. That lets you mark a running swap (realised to date + implied remaining) and build forward variance.' },
    { q: 'Why does a var swap strike sit above ATM implied vol?', a: 'Two reasons. Convexity: the var payoff is convex in vol, so the long holder pays for it. Skew: the replicating strip weights low-strike puts heavily (1/K²), and with a negative skew those carry high implied vols. Rule of thumb: close to the 90%-forward put vol.' },
    { q: 'Replicate a forward-start var swap T1→T2.', a: String.raw`Long \(T_2/(T_2 - T_1)\) var swap to \(T_2\), short \(T_1/(T_2 - T_1)\) var swap to \(T_1\) (in variance notional). It is pure vega until \(T_1\), and leveraged.` },
    { q: 'Var swap: theta and vega with zero rates?', a: String.raw`Options part \(= \sigma^2(T - t)/T\). Theta \(= -\sigma^2/T\). Vega \(= 2\sigma(T - t)/T\), positive and decaying with time.` },
    { q: 'Vega notional 100,000, strike 24. What is the variance notional?', a: String.raw`\(M = 100{,}000/(2\times24) \approx 2{,}083\) per variance point. Realised 30: payoff \(2083\times(900 - 576) \approx 675{,}000\). A vol swap would pay \(100{,}000\times6 = 600{,}000\): convexity.` }
  ],
  checkpoint: [
    { q: 'A long var swap vs a long vol swap (same vega notional, same strike):', choices: ['the var swap gains more and loses less', 'they are identical', 'the vol swap is convex'], correct: 0, why: 'Variance is convex in vol.' },
    { q: 'In the replication, the options are weighted by...', choices: ['1/K', '1/K²', 'K²'], correct: 1, why: 'The log-contract strip uses 1/u² weights.' },
    { q: 'The fair vol-swap strike is ... the square root of the var-swap strike.', choices: ['above', 'below', 'equal to'], correct: 1, why: 'Jensen: E√X ≤ √EX.' },
    { q: 'The var swap theta (r = 0) is...', choices: ['−σ²/T', '+σ²/T', '−2σ(T−t)/T'], correct: 0, why: 'Options part σ²(T−t)/T, derived in t.' }
  ]
});

COURSE.push({
  id: 'vol-models',
  part: 4,
  title: 'Local vol, stochastic vol and the forward smile',
  summary: 'Breeden-Litzenberger, Fokker-Planck, Dupire and Gatheral; why local vol misprices the forward smile; cliquets, one-touch hedging with lookbacks, and the Avellaneda uncertain-vol bid/offer.',
  minutes: 55,
  lessons: [
    {
      id: 'breeden',
      title: 'Reading the density from call prices',
      body: String.raw`
<p>Black-Scholes has constant volatility, so it cannot fit all option prices on one underlying: implied vol varies with strike and maturity. The curve for one maturity is the <strong>smile</strong> or <strong>skew</strong>. One fix is to model volatility as a deterministic function of time and spot,</p>
\[ \frac{dS_t}{S_t} = \mu_t\,dt + \sigma(t, S_t)\,dW_t \]
<p>so that a single model reproduces the whole smile instead of one model per option.</p>
<h4>The implied risk-neutral distribution</h4>
<p>Fix \(T > 0\) and assume all call prices \((C(K))_{K\in[0,\infty[}\) are known. Let \(f_T\) be the risk-neutral density of \(S_T\), \(f_T(x)\,dx = \mathbb{P}(S_T \in [x, x + dx])\), and \(\pi(x) = B(0, T)f_T(x)\) the discounted density. A European payoff \(h(S_T)\) is worth \(v_0 = \int_0^\infty\pi(x)h(x)\,dx\). For a call:</p>
\[ C(K) = B(0, T)\int_K^\infty f_T(x)(x - K)\,dx \;\Rightarrow\; \frac{\partial C}{\partial K} = -B(0, T)\int_K^\infty f_T(x)\,dx \;\Rightarrow\; \frac{\partial^2C}{\partial K^2} = B(0, T)f_T(K) \]
\[ \boxed{f_T(x) = \frac{1}{B(0, T)}\frac{\partial^2C}{\partial K^2}(x)} \]
<p>This is the <strong>Breeden-Litzenberger</strong> formula. Call prices on a continuum of strikes rebuild the density of \(S_T\) unambiguously: the <strong>implied distribution</strong>. A butterfly is a discrete second derivative, so butterfly prices <em>are</em> the density.</p>
<div class="lab" data-lab="breeden"></div>
`
    },
    {
      id: 'dupire',
      title: 'Dupire local volatility',
      body: String.raw`
<p>The <strong>Fokker-Planck</strong> (forward Kolmogorov) equation is the PDE satisfied by the density of a diffusion:</p>
\[ \frac{\partial f}{\partial T} + \mu\frac{\partial}{\partial x}(xf) - \frac12\frac{\partial^2}{\partial x^2}\left(x^2\sigma^2(x, T)f\right) = 0, \qquad f(x, t) = \delta(S_t - x) \]
<p>Combined with Breeden-Litzenberger it gives a forward equation on undiscounted call prices \(C(K, T) = \mathbb{E}^{\mathbb{Q}}[(S_T - K)^+]\), the <strong>Dupire equation</strong>:</p>
\[ \frac{\partial C}{\partial T} = \frac12\sigma^2(K, T)K^2\frac{\partial^2C}{\partial K^2} + \mu_T\left(C - K\frac{\partial C}{\partial K}\right), \qquad C(K, t) = (S_t - K)^+ \]
<details class="proof"><summary>Proof sketch</summary>
<p>Differentiate \(C(K, T) = \int_K^\infty f_T(x)(x - K)\,dx\) in \(T\), replace \(\partial_Tf_T\) with Fokker-Planck, and integrate by parts twice:</p>
\[ \int_K^\infty\frac12\frac{\partial^2}{\partial x^2}\left(x^2\sigma^2f\right)(x - K)\,dx = \frac12K^2\sigma^2(K, T)f_T(K) = \frac12\sigma^2(K, T)K^2\frac{\partial^2C}{\partial K^2} \]
\[ -\mu\int_K^\infty\frac{\partial}{\partial x}(xf)(x - K)\,dx = \mu\int_K^\infty xf_T(x)\,dx = \mu\left(C - K\frac{\partial C}{\partial K}\right) \]
</details>
<p>Inverting it gives the unique local vol function consistent with market prices, the <strong>Dupire formula</strong>:</p>
\[ \sigma_L^2(K, T) = 2\,\frac{\dfrac{\partial C}{\partial T} - \mu_T\left(C - K\dfrac{\partial C}{\partial K}\right)}{K^2\dfrac{\partial^2C}{\partial K^2}} \]
<p>\(\sigma_L\) can be computed from any regular set of option prices, even if the "true" model is different. It is then no longer a diffusion coefficient but has another meaning.</p>
<h4>What local vol really is</h4>
<p>In any stochastic vol model \(dS_t = S_t(\mu_t\,dt + \sigma_t\,dW_t)\) with \(\int_0^T\sigma_s^2\,ds < \infty\), define the local variance as the expected instantaneous variance conditional on the spot level:</p>
\[ \sigma_L^2(K, T) = \mathbb{E}^{\mathbb{Q}}\left[\sigma_T^2\mid S_T = K\right] \]
<p>Local variances can be read from traded options by arbitraging strike against maturity. <strong>Any stochastic vol model reproduces all vanilla prices if and only if it is consistent with Dupire local vol.</strong></p>
<p>Discretely, with small \(\Delta T, \Delta K\):</p>
\[ \frac{\partial C}{\partial T} \approx \frac{C(K, T + \Delta T) - C(K, T)}{\Delta T}, \qquad \frac{\partial^2C}{\partial K^2} \approx \frac{C(K + \Delta K, T) - 2C(K, T) + C(K - \Delta K, T)}{\Delta K^2} \]
<h4>In implied-vol terms (Gatheral)</h4>
<p>With total implied variance \(w(y, T) = \sigma_{impl}^2(K, T)\,T\) and forward log-moneyness \(y = \ln(K/F_T)\) (proof: <em>The Volatility Surface</em>, p. 11):</p>
\[ \sigma_L^2(K, T) = \frac{\dfrac{\partial w}{\partial T}}{1 - \dfrac yw\dfrac{\partial w}{\partial y} + \dfrac14\left(-\dfrac14 - \dfrac1w + \dfrac{y^2}{w^2}\right)\left(\dfrac{\partial w}{\partial y}\right)^2 + \dfrac12\dfrac{\partial^2w}{\partial y^2}} \]
<p>Without smile (\(w\) independent of \(y\)), \(\sigma_L^2 = \partial w/\partial T\): local variance is the forward implied variance.</p>
<div class="lab" data-lab="local-vol"></div>
`
    },
    {
      id: 'stoch-vol',
      title: 'Stochastic volatility and the forward smile',
      body: String.raw`
<p>The title is misleading: local vol is also a form of stochastic vol, since vol is random. But local vol depends on a <strong>single risk factor</strong>, the underlying, so hedging needs positions in the underlying only. <strong>Stochastic vol</strong> models add a second source of risk.</p>
<p>They are used for products depending on <strong>forward volatility</strong>, the vol realised between two future dates. Local vol prices vol from today to any future date correctly from today's quotes. Forward variance can be built as the difference of variances to two future dates, and from it a forward smile.</p>
<p>Empirically the forward smile implied by market quotes is rather <strong>flat for long maturities</strong> (no skew). The market prices a steep skew at short maturities because it charges more vol when spot falls, to compensate the loss of a short-gamma position. For forward vol the market cannot predict the level of the fall.</p>
<figure class="fig" data-fig="forward-smile"></figure>
<p>When a product depends on the forward smile, add a vol risk factor to create forward skew and convexity:</p>
\[ \frac{dS_t}{S_t} = \mu(t)\,dt + \sigma(S, t)\exp(\nu_t)\,dW_t, \qquad d\nu_t = (a_t - \lambda_t\nu_t)\,dt + \text{vol}_t\,dW'_t \]
<p>Local variance must stay Dupire-consistent to reproduce all vanillas, so \(a_t\) and \(\lambda_t\) are chosen such that \(\sigma_L^2(K, T) = \mathbb{E}^{\mathbb{Q}}[\sigma_T^2\mid S_T = K]\) with \(\sigma_T = \sigma(S_T, T)\exp(\nu_T)\).</p>
<ul>
  <li>\(\rho_t = \text{Corr}(W_t, W'_t)\) drives the <strong>slope</strong> of the forward smile.</li>
  <li>\(\text{vol}_t\), the vol of vol, creates its <strong>convexity</strong>.</li>
</ul>
<p>Calibrating the leverage function is harder than Dupire. Two known methods, both slow:</p>
<ol>
  <li><strong>Monte Carlo:</strong> assume a parametric form for the vol and calibrate its parameters with a numerical solver on Monte Carlo prices.</li>
  <li><strong>Fixed point on Fokker-Planck:</strong> start with a piecewise-constant \(\sigma_0\), solve for \(f_0\), deduce \(\sigma_1\), re-inject to get \(f_1\) then \(\sigma_2\), and stop when \(\sigma_i\) and \(\sigma_{i+1}\) are very close (as when solving \(f(x) = x\) by fixed point). Very costly, and numerically unstable when spot/vol correlation is high.</li>
</ol>
`
    },
    {
      id: 'cliquet-onetouch',
      title: 'Cliquets and one-touch options',
      body: String.raw`
<h4>Cliquets</h4>
<p>A cliquet ("ratchet") option is a global exotic made of several options starting at later dates for set periods, each struck at the spot observed on its start date. Each performance is recorded and paid either periodically (at each option's maturity) or once at the cliquet's maturity. "Cliquet" refers to the reset of observations. Example:</p>
\[ \text{Payoff} = \sum_{i=1}^{n}\text{Call}(T_{i+1}, K = S_i) \]
<figure class="fig" data-fig="cliquet"></figure>
<p>The option is on performances starting in the future, so fair pricing needs a <strong>stochastic vol</strong> model that captures the slope and convexity of the <strong>future smile</strong>. See the <a href="#instrument-cliquet">cliquet station</a>.</p>
<h4>One-touch: a hidden forward-smile dependence</h4>
<p>A <strong>one-touch</strong> pays 1 at maturity if the maximum of \(S\) exceeds \(B\), with \(S_0 < B\). Take zero rates and dividends. Think first of the hedge of a <strong>lookback</strong> call:</p>
\[ \text{payoff}_{lookback} = \left(\max_{0 \lt t \lt T}S_t - K\right)^+ \]
<p>Its hedge price is that of <strong>two European calls</strong> of the same maturity. When the underlying touches \(K\) and moves to \(K + \varepsilon\),</p>
\[ \left(\max_{0 \lt t \lt T}S_t - K\right)^+ = \varepsilon + \left(\max_{0 \lt t \lt T}S_t - (K + \varepsilon)\right)^+ \]
<p>since \(K + \varepsilon\) is the new guaranteed maximum. Holding two calls struck \(K\), at that moment sell them and buy two calls struck \(K + \varepsilon\). With zero rates and the underlying at the money (\(N(d_2) \approx \frac12\)), this generates</p>
\[ 2\,\text{Call}(K, T) - 2\,\text{Call}(K + \varepsilon, T) = -2\frac{\partial\text{Call}(S, K)}{\partial K}\Big|_{S=K}\varepsilon = 2N(d_2)\,\varepsilon \approx \varepsilon \]
<p>The roll yields two calls covering the new payoff plus the cash \(\varepsilon\): a perfect replication.</p>
<p>The one-touch is the probability that the max crosses \(B\), so it is replicated by two lookback calls with close strikes, that is by two very tight <strong>call spreads</strong> rolled in the future whenever the maximum reaches a new level. That hedge depends on the future <strong>slope</strong> of the forward-start smile.</p>
<div class="key"><strong>Local vol underprices the one-touch</strong>: it ignores the forward skew. The price assumes a flat future slope, hence cheap call spreads, but the market will charge more for them when the maximum reaches a new level.</div>
`
    },
    {
      id: 'avellaneda',
      title: 'Vol bid/offer: the Avellaneda uncertain-vol model',
      body: String.raw`
<p>For illiquid underlyings, quotes are too sparse to imply a reliable vol curve. Price with an <strong>uncertain volatility</strong> model. Recall the P&amp;L of a short, delta-hedged option:</p>
\[ \text{P\&L} = \frac12\Gamma S^2\left(\sigma^2\,dt - \left(\frac{\Delta S}{S}\right)^2\right) \]
<p>This assumes nothing about realised vol. That matters in practice: you can manage the position knowing only Black-Scholes. If you are gamma positive seen from the sold option (a short convex payoff), an <strong>upper bound</strong> on realised vol is enough to guarantee a positive P&amp;L, and vice versa.</p>
<p>With unknown vol in \([\sigma_{min}, \sigma_{max}]\), look for the lowest price at which you can sell and manage the option. For a call (or any convex payoff, gamma positive) the bank prices at \(\sigma = \sigma_{max}\): if realised vol stays in the band, P&amp;L is always positive.</p>
<p>For complex payoffs, gamma changes sign with spot and vol, so the pricing vol is not obvious and depends on the gamma level. In the Black-Scholes PDE, replace the gamma term by</p>
\[ \frac12S_t^2\left(\sigma_{max}^2\max(\Gamma, 0) + \sigma_{min}^2\min(\Gamma, 0)\right) \]
<p>This is the <strong>Black-Scholes-Barenblatt</strong> PDE:</p>
\[ \frac{\partial\pi}{\partial t} + rS\frac{\partial\pi}{\partial S} + \frac12\sigma^2\!\left(\frac{\partial^2\pi}{\partial S^2}\right)S^2\frac{\partial^2\pi}{\partial S^2} = r\pi, \qquad \sigma^2\!\left(\frac{\partial^2\pi}{\partial S^2}\right) = \begin{cases}\sigma_{max}^2 & \text{if } \partial^2\pi/\partial S^2 > 0\\ \sigma_{min}^2 & \text{if } \partial^2\pi/\partial S^2 < 0\end{cases} \]
<p>If the bank is long rather than short (the bid side), swap the roles: \(\sigma_{min}\) where gamma is positive, \(\sigma_{max}\) where it is negative.</p>
<div class="lab" data-lab="uvm"></div>
<p>On a call spread, gamma changes sign across the two strikes. The UVM offer is above the Black-Scholes price at <em>any</em> single vol in the band: the true worst case is a vol that switches with the sign of gamma.</p>
`
    }
  ],
  drills: [
    { q: 'How do you extract the risk-neutral density from the market?', a: String.raw`Breeden-Litzenberger: \(f_T(K) = \frac{1}{B(0, T)}\partial^2C/\partial K^2\). In practice use a tight butterfly divided by the squared wing width, or differentiate a smooth (arbitrage-free) fit of the smile twice.` },
    { q: 'What is local volatility, intuitively?', a: String.raw`The vol function \(\sigma(S, t)\) that reprices every vanilla. In any stochastic vol model it equals \(\mathbb{E}[\sigma_T^2\mid S_T = K]\): the expected instantaneous variance given the spot is at K at T.` },
    { q: 'Why does local vol misprice cliquets and one-touches?', a: 'Local vol fits today\'s smile but implies a forward smile that flattens and loses skew. Cliquets need the future smile, and one-touches need the future skew (the cost of rolled call spreads). Local vol underprices both, which is why stochastic vol (or local-stochastic vol) is used.' },
    { q: 'Hedge a lookback call with vanillas.', a: 'Hold two ATM-forward calls struck at the current max. Each time a new max K+ε is set, roll into two calls struck K+ε: that generates 2N(d2)ε ≈ ε (r = 0, at the money), exactly the increase of the payoff.' },
    { q: 'What is the role of ρ and of vol of vol in a stochastic vol model?', a: 'ρ (spot/vol correlation) sets the slope (skew) of the forward smile. Vol of vol sets its curvature (convexity).' },
    { q: 'You sell a call spread on an illiquid stock. Which vol do you use?', a: 'None single: use the uncertain-vol (BSB) PDE with σmax where gamma > 0 (near the long strike) and σmin where gamma < 0 (near the short strike). The resulting offer is above any constant-vol price.' }
  ],
  checkpoint: [
    { q: '∂²C/∂K² equals...', choices: ['the discounted risk-neutral density at K', 'the vanilla gamma', 'the digital price'], correct: 0, why: 'Breeden-Litzenberger.' },
    { q: 'Without smile, local variance equals...', choices: ['zero', 'the forward implied variance ∂w/∂T', 'the ATM vol'], correct: 1, why: 'Gatheral formula with w independent of y.' },
    { q: 'Local vol prices a one-touch...', choices: ['too high', 'too low', 'exactly'], correct: 1, why: 'It ignores the forward skew of the rolled call spreads.' },
    { q: 'In a stochastic vol model, the forward smile slope comes mainly from...', choices: ['vol of vol', 'spot/vol correlation ρ', 'the drift'], correct: 1, why: 'ρ drives slope, vol of vol drives convexity.' },
    { q: 'Selling a convex payoff under uncertain vol, you price at...', choices: ['σmin', 'σmax', 'the average'], correct: 1, why: 'Positive gamma for the payoff: the worst case for the seller is high realised vol.' }
  ]
});
