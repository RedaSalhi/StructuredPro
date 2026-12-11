// ============================================
// DESK COURSE · PART III · EXOTIC OPTIONS
// ============================================
window.COURSE = window.COURSE || [];

COURSE.push({
  id: 'digitals',
  part: 3,
  title: 'Digital (binary) options',
  summary: 'Pricing, replication with a call spread, the full Greek table with derivations, smile sensitivity, and how desks smooth the Greeks with gaps.',
  minutes: 40,
  lessons: [
    {
      id: 'definition',
      title: 'What a digital pays',
      body: String.raw`
<p>A digital option pays a <strong>fixed amount</strong> once the underlying crosses a given level (the strike), upwards or downwards.</p>
<ul>
  <li>A binary <strong>call</strong> (resp. <strong>put</strong>) pays when the underlying ends above (resp. below) the strike.</li>
  <li>The crossing can be observed at maturity only (<strong>European</strong> digital) or during the whole life of the product (<strong>American</strong> digital, the one-touch).</li>
</ul>
<p>Before maturity the value of a binary call is an S-shaped curve going from 0 to the discounted payout. The <strong>time value is positive out of the money and negative in the money</strong>. The shape looks like a vanilla delta, which is no accident given the pricing formula.</p>
<figure class="fig" data-fig="digital-shape"></figure>
\[ \text{Binary call} = e^{-r(T-t)}N(d_2) \qquad \text{Binary put} = e^{-r(T-t)}(1 - N(d_2)) \]
<p>A binary call plus a binary put with the same strike pay 1 for sure: together they are worth \(e^{-r(T-t)}\).</p>
`
    },
    {
      id: 'replication',
      title: 'Replication with a call spread',
      body: String.raw`
<p>A call spread buys a call of strike \(K_1\) and sells a call of strike \(K_2 > K_1\), same maturity:</p>
\[ \text{Payoff} = (S_T - K_1)\mathbb{1}_{S_T > K_1} - (S_T - K_2)\mathbb{1}_{S_T > K_2} \]
<p>It pays \(h = K_2 - K_1\) above \(K_2\). So a binary call paying \(h\) is replicated by a call spread with \(K_2 - K_1 \simeq 0\). For a digital of size 1:</p>
\[ P_{digit} = \lim_{h\to0}\frac{1}{K_2 - K_1}\,\text{Price}_{call\ spread} = \lim_{h\to0}\frac{C_{K_1} - C_{K_2}}{K_2 - K_1} = -\frac{\partial C}{\partial K} = e^{-r(T-t)}N(d_2) \]
<p>The last step is the dual delta of module 5.</p>
<div class="lab" data-lab="digital-spread"></div>
`
    },
    {
      id: 'greeks',
      title: 'The digital Greeks',
      body: String.raw`
<div class="table-scroll"><table class="c-table greeks">
<thead><tr><th></th><th>Binary call</th><th>Binary put</th></tr></thead>
<tbody>
<tr><td><strong>Value</strong></td><td>\(e^{-r\tau}N(d_2)\)</td><td>\(e^{-r\tau}(1 - N(d_2))\)</td></tr>
<tr><td><strong>Delta</strong></td><td>\(\dfrac{e^{-r\tau}N'(d_2)}{\sigma S\sqrt\tau}\)</td><td>\(-\dfrac{e^{-r\tau}N'(d_2)}{\sigma S\sqrt\tau}\)</td></tr>
<tr><td><strong>Gamma</strong></td><td>\(-\dfrac{e^{-r\tau}d_1N'(d_2)}{\sigma^2S^2\tau}\)</td><td>\(\dfrac{e^{-r\tau}d_1N'(d_2)}{\sigma^2S^2\tau}\)</td></tr>
<tr><td><strong>Theta</strong> \(\partial V/\partial t\)</td><td>\(re^{-r\tau}N(d_2) + e^{-r\tau}N'(d_2)\left(\dfrac{d_1}{2\tau} - \dfrac{r-D}{\sigma\sqrt\tau}\right)\)</td><td>\(re^{-r\tau}(1 - N(d_2)) - e^{-r\tau}N'(d_2)\left(\dfrac{d_1}{2\tau} - \dfrac{r-D}{\sigma\sqrt\tau}\right)\)</td></tr>
<tr><td><strong>Speed</strong></td><td>\(-\dfrac{e^{-r\tau}N'(d_2)}{\sigma^2S^3\tau}\left(-2d_1 + \dfrac{1 - d_1d_2}{\sigma\sqrt\tau}\right)\)</td><td>\(\dfrac{e^{-r\tau}N'(d_2)}{\sigma^2S^3\tau}\left(-2d_1 + \dfrac{1 - d_1d_2}{\sigma\sqrt\tau}\right)\)</td></tr>
<tr><td><strong>Vega</strong></td><td>\(-e^{-r\tau}N'(d_2)\left(\sqrt\tau + \dfrac{d_2}{\sigma}\right)\)</td><td>\(e^{-r\tau}N'(d_2)\left(\sqrt\tau + \dfrac{d_2}{\sigma}\right)\)</td></tr>
<tr><td><strong>Rho (r)</strong></td><td>\(-\tau e^{-r\tau}N(d_2) + \dfrac{\sqrt\tau}{\sigma}e^{-r\tau}N'(d_2)\)</td><td>\(-\tau e^{-r\tau}(1 - N(d_2)) - \dfrac{\sqrt\tau}{\sigma}e^{-r\tau}N'(d_2)\)</td></tr>
<tr><td><strong>Rho (D)</strong></td><td>\(-\dfrac{\sqrt\tau}{\sigma}e^{-r\tau}N'(d_2)\)</td><td>\(\dfrac{\sqrt\tau}{\sigma}e^{-r\tau}N'(d_2)\)</td></tr>
</tbody></table></div>
<p class="source">Source: Willmott.</p>

<details class="proof"><summary>Delta: proportional to the vanilla gamma</summary>
\[ \Delta_{digit} = \frac{\partial}{\partial S}\left(e^{-r\tau}N(d_2)\right) = e^{-r\tau}N'(d_2)\frac{\partial d_2}{\partial S} = \frac{e^{-r\tau}N'(d_2)}{S\sigma\sqrt\tau} \]
<p>For a vanilla call \(SN'(d_1) = Ke^{-r\tau}N'(d_2)\), hence</p>
\[ \Delta_{digit} = \frac{N'(d_1)}{K\sigma\sqrt\tau} = \Gamma_{C\,vanilla}\times\frac{S}{K} \]
<p>The delta of a digital call is proportional to the gamma of a vanilla call.</p>
</details>
<details class="proof"><summary>Gamma</summary>
\[ \Gamma_{digit} = \frac{\partial}{\partial S}\frac{N'(d_1)}{K\sigma\sqrt\tau} = \frac{N''(d_1)}{K\sigma\sqrt\tau}\cdot\frac{1}{S\sigma\sqrt\tau} \]
<p>With \(N'(x) = \frac{1}{\sqrt{2\pi}}e^{-x^2/2}\), \(N''(x) = -xN'(x)\), so \(N''(d_1) = -d_1N'(d_1)\) and</p>
\[ \Gamma_{digit} = \frac{N'(d_1)}{S\sigma\sqrt\tau}\cdot\frac{-d_1}{K\sigma\sqrt\tau} = \Gamma_{C\,vanilla}\cdot\frac{-d_1}{K\sigma\sqrt\tau} \]
</details>
<details class="proof"><summary>Vega</summary>
\[ \nu_{digit} = e^{-r\tau}N'(d_2)\frac{\partial d_2}{\partial\sigma}, \qquad d_2 = \frac{\ln\frac SK + (r - \frac12\sigma^2)\tau}{\sigma\sqrt\tau} \]
\[ \frac{\partial d_2}{\partial\sigma} = -\frac{\ln\frac SK}{\sigma^2\sqrt\tau} - \frac{r\sqrt\tau}{\sigma^2} - \frac12\sqrt\tau = -\frac1\sigma\cdot\frac{\ln\frac SK + (r + \frac12\sigma^2)\tau}{\sigma\sqrt\tau} = -\frac{d_1}{\sigma} = -\left(\sqrt\tau + \frac{d_2}{\sigma}\right) \]
\[ \nu_{digit} = -e^{-r\tau}N'(d_2)\left(\sqrt\tau + \frac{d_2}{\sigma}\right) \]
</details>
<details class="proof"><summary>Theta</summary>
<p>With \(\tau = T - t\) (so \(\partial\tau/\partial t = -1\)):</p>
\[ \theta_{digit} = re^{-r\tau}N(d_2) + e^{-r\tau}N'(d_2)\frac{\partial d_2}{\partial t}, \qquad \frac{\partial d_2}{\partial t} = \frac{\partial d_1}{\partial t} + \frac{\sigma}{2\sqrt\tau} \]
\[ \frac{\partial d_1}{\partial t} = -\frac{\sigma}{2\sqrt\tau} - \frac{r}{\sigma\sqrt\tau} + \frac{d_1}{2\tau} \]
\[ \theta_{digit} = re^{-r\tau}N(d_2) + e^{-r\tau}N'(d_2)\left(\frac{d_1}{2\tau} - \frac{r}{\sigma\sqrt\tau}\right) \]
<p>(With a dividend yield, \(r\) becomes \(r - D\) inside the bracket, as in the table.)</p>
</details>
<div class="lab" data-lab="digital-greeks"></div>
`
    },
    {
      id: 'smile-gaps',
      title: 'Smile sensitivity and smoothing the Greeks',
      body: String.raw`
<p><strong>Smile.</strong> To see how a binary reacts to the smile (say a steeper skew), think of it as a tight call spread. A steeper smile usually <strong>increases</strong> the value of a digital call: \(C = C_{noskew} - \text{Vega}_v\times\text{Skew}\) (module 6).</p>
<p><strong>Smoothing delta and gamma.</strong> A trader who sells a digital faces huge delta and gamma near the strike as maturity approaches. Banks therefore:</p>
<ol>
  <li><strong>European digital:</strong> add a call spread to the payoff (a <em>gap triangle</em>). Its strikes are further apart when the underlying is less liquid and when the digital's notional is larger. The maximum delta is capped at the call spread's slope.</li>
  <li><strong>American digital:</strong> shift the barrier artificially, lowering the strike of a binary call (or raising it) so the trader hedges "early" and anticipates the delta jump. Since observations are many, the jump is smoothed anyway.</li>
</ol>
<figure class="fig" data-fig="gap-triangle"></figure>
<p>Gaps must be <strong>conservative</strong> for the bank: the gapped product over-hedges the product without gap. Depending on its side of the deal, the bank wants to maximise or minimise the payout.</p>
<ul>
  <li><strong>Products of constant sign</strong> (a call with a barrier): the output is always positive. Add a gap that widens the exercise interval to maximise the output, or the opposite gap to minimise it.</li>
  <li><strong>Products of unknown sign</strong> (a barrier-dependent forward, \((S_T - K)\mathbb{1}_{\{S_{T'} < B\}}\)): three ways to choose the gap's direction:
    <ol>
      <li>Price the payoff without the barrier \((S_T - K)\) and choose the gap's direction from its sign. The gap over-hedges on average.</li>
      <li>Price two payoffs, one with each gap direction, and take the max.</li>
      <li>Path by path: compute the payout and apply the gap according to its sign. This is the most exact method: conservative price and stable Greeks.</li>
    </ol>
  </li>
</ul>
`
    }
  ],
  drills: [
    { q: 'Recover the shape of the digital gamma from the slopes of its delta.', a: String.raw`The delta is a bell centred near the strike, taller and narrower as expiry nears. Gamma is its slope: positive left of the peak, zero at the peak (around \(d_1 = 0\)), negative to the right. As expiry nears, both lobes grow and get closer: gamma changes sign violently at the strike.` },
    { q: 'Give an intuitive explanation of the digital call vega shape.', a: String.raw`Out of the money, more vol raises the chance of ending above the strike, so vega is positive. In the money, more vol raises the chance of falling back below, so vega is negative. It crosses zero near \(d_1 = 0\), close to the strike. The lobes are larger and closer to the strike for short expiries and low vols. Formula: \(-e^{-r\tau}N'(d_2)d_1/\sigma\).` },
    { q: 'Give an intuitive explanation of the digital call theta shape (r = 0).', a: String.raw`\(\theta = N'(d_2)d_1/(2\tau)\). In the money, time passing makes it more likely to stay above the strike, so the value rises and theta is positive. Out of the money, time running out lowers the chance of getting there, so theta is negative. It explodes near the strike as expiry approaches.` },
    { q: 'Why does a desk add a call spread "gap" to a sold digital?', a: 'The digital\'s delta tends to infinity at the strike near expiry and cannot be hedged. Replacing the step by a call spread caps the delta at 1/(K2 − K1) per unit payout. Choosing the side that over-hedges keeps the price conservative.' },
    { q: 'Digital call delta vs vanilla gamma?', a: String.raw`\(\Delta_{digit} = \Gamma_{vanilla}\times S/K\): the digital's delta is the vanilla's gamma, up to a factor.` }
  ],
  checkpoint: [
    { q: 'A binary call + a binary put (same K, T) are worth...', choices: ['1', 'e^{−r(T−t)}', '2 N(d2)'], correct: 1, why: 'Together they pay 1 for sure at T.' },
    { q: 'A digital call is the limit of...', choices: ['a call spread divided by its width', 'a straddle', 'a butterfly'], correct: 0, why: '(C_{K1} − C_{K2})/(K2 − K1) → −∂C/∂K.' },
    { q: 'Deep in the money, a digital call\'s vega is...', choices: ['positive', 'negative', 'zero'], correct: 1, why: 'More vol raises the risk of falling below the strike.' },
    { q: 'The most exact way to set the gap direction on a payoff of unknown sign is...', choices: ['use the sign without barrier', 'take the max of both gaps', 'path by path according to the payout\'s sign'], correct: 2, why: 'Conservative price and stable Greeks.' }
  ]
});

COURSE.push({
  id: 'callables',
  part: 3,
  title: 'Callables: Longstaff-Schwartz, and the autocall desk',
  summary: 'Least-squares Monte Carlo step by step on eight paths, the algorithm and its convergence, then how a trading desk hedges an autocall, Greek by Greek.',
  minutes: 60,
  lessons: [
    {
      id: 'lsm-idea',
      title: 'Why Monte Carlo struggles with early exercise',
      body: String.raw`
<p>This section follows "Valuing American Options by Simulation: A Simple Least-Squares Approach" by Francis A. Longstaff and Eduardo S. Schwartz.</p>
<p>An American option can be exercised at any date of its life. To use that flexibility, the holder must answer: <strong>what is the optimal exercise date?</strong> At each exercise date he compares the intrinsic value with the <strong>continuation value</strong> (the value of keeping the option alive).</p>
<p>With Monte Carlo, computing the continuation value at each date would mean launching another Monte Carlo from that point: \(n^2\) simulations. Since the mid-1990s, adaptations exist: first proposed by Carrière (1996), improved by Longstaff and Schwartz (2001), the most used method couples <strong>least-squares regressions</strong> with Monte Carlo.</p>
<p>The <strong>LSM</strong> algorithm estimates the continuation value by regressing, at each date \(t_j\) where \(S = S_j\), the discounted cash flows generated by the option on state variables (the underlying price). The fitted value is a direct estimate of the continuation value \(V_c(t_j, S_j)\), compared with the exercise value \(V_e(t_j, S_j)\) to decide. Doing this at every exercise date gives an optimal exercise strategy along each path, hence the American value by simulation.</p>
<figure class="fig" data-fig="lsm-idea"></figure>

`
    },
    {
      id: 'lsm-example',
      title: 'The eight-path example',
      body: String.raw`
<p>An American put on a non-dividend stock, strike \(K = 1.10\), rate \(r = 6\%\), exercisable at \(t = 1, 2, 3\). Eight paths under the risk-neutral probability:</p>
<table class="c-table num"><thead><tr><th>Path</th><th>t = 0</th><th>t = 1</th><th>t = 2</th><th>t = 3</th></tr></thead><tbody>
<tr><td>1</td><td>1.00</td><td>1.09</td><td>1.08</td><td>1.34</td></tr>
<tr><td>2</td><td>1.00</td><td>1.16</td><td>1.26</td><td>1.54</td></tr>
<tr><td>3</td><td>1.00</td><td>1.22</td><td>1.07</td><td>1.03</td></tr>
<tr><td>4</td><td>1.00</td><td>0.93</td><td>0.97</td><td>0.92</td></tr>
<tr><td>5</td><td>1.00</td><td>1.11</td><td>1.56</td><td>1.52</td></tr>
<tr><td>6</td><td>1.00</td><td>0.76</td><td>0.77</td><td>0.90</td></tr>
<tr><td>7</td><td>1.00</td><td>0.92</td><td>0.84</td><td>1.01</td></tr>
<tr><td>8</td><td>1.00</td><td>0.88</td><td>1.22</td><td>1.34</td></tr>
</tbody></table>
<p>Step through the algorithm below. Every number is recomputed live in your browser, regressions included.</p>
<div class="lab" data-lab="lsm"></div>
<details class="proof"><summary>The same steps, written out</summary>
<p><strong>At t = 3.</strong> If not exercised before, the holder gets \((K - S_3)^+\): 0, 0, 0.07, 0.18, 0, 0.20, 0.09, 0 on paths 1 to 8. These are the flows of a European put.</p>
<p><strong>At t = 2.</strong> The put is in the money on 5 paths (1, 3, 4, 6, 7). Call \(X\) their prices at \(t = 2\) and \(Y\) the flows at \(t = 3\) discounted one period (\(e^{-0.06} = 0.94176\)):</p>
<table class="c-table num"><thead><tr><th>Path</th><th>Y</th><th>X</th></tr></thead><tbody>
<tr><td>1</td><td>0.00 × 0.94176</td><td>1.08</td></tr><tr><td>3</td><td>0.07 × 0.94176</td><td>1.07</td></tr><tr><td>4</td><td>0.18 × 0.94176</td><td>0.97</td></tr><tr><td>6</td><td>0.20 × 0.94176</td><td>0.77</td></tr><tr><td>7</td><td>0.09 × 0.94176</td><td>0.84</td></tr></tbody></table>
<p>Least squares of \(Y\) on \((1, X, X^2)\): \(\mathbb{E}[Y\mid X] = -1.070 + 2.983X - 1.813X^2\).</p>
<table class="c-table num"><thead><tr><th>Path</th><th>Exercise</th><th>Continuation</th></tr></thead><tbody>
<tr><td>1</td><td>0.02</td><td>0.0369</td></tr><tr><td>3</td><td>0.03</td><td>0.0461</td></tr><tr><td>4</td><td>0.13</td><td>0.1176</td></tr><tr><td>6</td><td>0.33</td><td>0.1520</td></tr><tr><td>7</td><td>0.26</td><td>0.1565</td></tr></tbody></table>
<p>Exercise at \(t = 2\) on paths 4, 6 and 7. Flows if not exercised at \(t = 1\): path 3 gets 0.07 at \(t = 3\); paths 4, 6, 7 get 0.13, 0.33, 0.26 at \(t = 2\); the others nothing.</p>
<p><strong>At t = 1.</strong> Use the flows actually realised along each path (discounted), not the estimates. In the money: paths 1, 4, 6, 7, 8. Regression: \(\mathbb{E}[Y\mid X] = 2.038 - 3.335X + 1.356X^2\).</p>
<table class="c-table num"><thead><tr><th>Path</th><th>Exercise</th><th>Continuation</th></tr></thead><tbody>
<tr><td>1</td><td>0.01</td><td>0.0139</td></tr><tr><td>4</td><td>0.17</td><td>0.1092</td></tr><tr><td>6</td><td>0.34</td><td>0.2866</td></tr><tr><td>7</td><td>0.18</td><td>0.1175</td></tr><tr><td>8</td><td>0.22</td><td>0.1533</td></tr></tbody></table>
<p><strong>Stopping rule.</strong> Exercise at \(t = 1\) on paths 4, 6, 7, 8; at \(t = 3\) on path 3; never on 1, 2, 5. Flows: 0.17, 0.34, 0.18, 0.22 at \(t = 1\), 0.07 at \(t = 3\).</p>
\[ P_{US} = \frac18\left[0.07e^{-3\times0.06} + (0.17 + 0.34 + 0.18 + 0.22)e^{-0.06}\right] = \frac18[0.0585 + 0.8570] \approx 0.1144 \]
\[ P_{EUR} = \frac18(0.07 + 0.18 + 0.20 + 0.09)e^{-3\times0.06} = \frac{0.54\times0.8353}{8} \approx 0.0564 \]
</details>
`
    },
    {
      id: 'lsm-algo',
      title: 'The algorithm, formally',
      body: String.raw`
<p>Take a complete filtered probability space \((\Omega, \mathcal{F}, \mathbb{P})\) on \([0, T]\), with natural filtration \((\mathcal{F}_t)\), and a risk-neutral \(\mathbb{Q}\) under which discounted prices are martingales. Payoffs are in \(L^2(\Omega, \mathcal{F}, \mathbb{Q})\) (square-integrable).</p>
<p>Standard theory says the American value is the maximum of discounted cash flows over all <strong>stopping times</strong>. Write \(C(\omega, s; t, T)\) for the cash flows of the option when it is not exercised at or before \(t\) and the holder follows the optimal strategy for all \(t < s \le T\).</p>
<p>Start with <strong>Bermudan</strong> options, exercisable at \(0 = t_0 < t_1 < \dots < t_N = T\); they converge to American options when \(N \to \infty\). At expiry, exercise if in the money. At \(t_n\) before expiry, compare immediate exercise, known and equal to \((K - S_{t_n})^+\), with the unknown continuation value:</p>
\[ F(\omega, t_n) = \mathbb{E}^{\mathbb{Q}}\left[\sum_{j=n+1}^{N}\exp\left(-\int_{t_n}^{t_j}r(\omega, s)\,ds\right)C(\omega, t_j; t_n, T)\ \Big|\ \mathcal{F}_{t_n}\right] \]
<p>Exercise as soon as the exercise value is at least the continuation value.</p>
<h4>The regression</h4>
<p>LSM is a <strong>backward</strong> algorithm that approximates the conditional expectation at \(t_{N-1}, t_{N-2}, \dots, t_1\) by least squares, assuming \(F(\omega, t_{n-1})\) is a linear combination of \(\mathcal{F}_{t_{n-1}}\)-measurable functions. Justification: the conditional expectation is square-integrable, and that space is a Hilbert space with an orthonormal basis, so it is a linear combination of basis elements. If the underlying \(X\) is Markov, one choice is the weighted <strong>Laguerre polynomials</strong>:</p>
\[ L_0(X) = e^{-X/2}, \quad L_1(X) = e^{-X/2}(1 - X), \quad L_2(X) = e^{-X/2}\left(1 - 2X + \frac{X^2}{2}\right), \quad L_n(X) = e^{-X/2}\frac{e^X}{n!}\frac{d^n}{dX^n}\left(X^ne^{-X}\right) \]
\[ F(\omega, t_{N-1}) = \sum_{j=0}^{\infty}a_jL_j(X) \]
<p>Other bases work: Hermite, Legendre, Chebyshev, Gegenbauer, Jacobi polynomials. In practice keep the first \(M\) functions, \(F_M(\omega, t_{N-1})\), estimated by regressing the discounted flows \(C(\omega, s; t_{N-1}, T)\) on the basis functions <strong>over in-the-money paths only</strong>. Restricting to that region means far fewer basis functions are needed for a good fit.</p>
<p>Since the basis functions are i.i.d. across paths, the regression estimate \(\hat F_M\) converges in \(L^2\) and in probability to \(F_M\) as the number of paths grows (Theorem 3.5, White 1984). Then compare with intrinsic value on each in-the-money path, decide, update the flows, and move one date back. The American value at \(t = 0\) is the average of discounted flows over all paths.</p>
<p>With several underlyings the basis must cover all of them: the number of basis functions grows exponentially with the dimension, yet high-dimensional problems remain manageable in practice.</p>
`
    },
    {
      id: 'lsm-convergence',
      title: 'Convergence and the American put table',
      body: String.raw`
<div class="key"><strong>Proposition 1 (lower bound).</strong> For any finite \(M, N\) and any coefficient vector \(\theta \in \mathbb{R}^{M\times(N-1)}\), with \(LSM(\omega; M, N)\) the discounted flows of the LSM exercise strategy:
\[ V(X) \ge \lim_{L\to\infty}\frac1L\sum_{i=1}^{L}LSM(\omega_i; M, N) \]</div>
<p>The true value maximises cash flows over stopping rules, so any other rule, LSM included, gives a value below or equal. That is a convergence criterion: increase \(M\) until the LSM value stops increasing.</p>
<p>A general convergence result in \(N\) (time steps), \(M\) (basis functions) and \(L\) (paths) is hard to give, and estimation errors propagate from one iteration to the next. With two exercise dates it is easy:</p>
<div class="key"><strong>Proposition 2.</strong> Let the option depend on a Markov state \(X\) on \([0, \infty[\), exercisable only at \(t_1\) and \(t_2\), with \(F(\omega, t_1)\) absolutely continuous and \(\int_0^\infty e^{-X}F^2(\omega, t_1)\,dX < \infty\), \(\int_0^\infty e^{-X}F_X^2(\omega, t_1)\,dX < \infty\). Then for all \(\varepsilon > 0\) there exists \(M < \infty\) such that
\[ \lim_{L\to\infty}\mathbb{P}\left(\left|V(X) - \frac1L\sum_{i=1}^{L}LSM(\omega_i; M, N)\right| > \varepsilon\right) = 0 \]</div>
<p>With \(M\) large enough and \(L \to \infty\), LSM is accurate to within \(\varepsilon\), arbitrary. It relies on the uniform convergence of \(F_M\) to \(F\) on \([0, \infty[\) (a series \(\sum f_n\) converges uniformly iff the remainder \(R_n = \sum_{k>n}f_k\) tends uniformly to 0). The number of basis functions need not go to infinity like the number of paths. The result extends to higher dimensions.</p>
<h4>American puts: LSM vs finite differences</h4>
<p>\(dS = rS\,dt + \sigma S\,dZ\), \(K = 40\), \(r = 6\%\), 50 exercise dates a year. LSM uses four regressors (a constant and the first three Laguerre polynomials; more change nothing), \(L = 10{,}000\) paths. The benchmark solves the PDE \(\frac{\sigma^2S^2}{2}P_{SS} + rSP_S - rP + P_t = 0\), \(P(S, T) = \max(0, K - S_T)\), with the American constraint \(P \ge K - S\), by an implicit finite-difference scheme on a 40,000 × 1,000 grid. The early-exercise value (American minus Black-Scholes European) is the hard part to get right.</p>
<div class="table-scroll"><table class="c-table num small">
<thead><tr><th>S</th><th>σ</th><th>T</th><th>FD American</th><th>European</th><th>FD early ex.</th><th>LSM American</th><th>(s.e.)</th><th>LSM early ex.</th><th>Diff.</th></tr></thead><tbody>
<tr><td>36</td><td>.20</td><td>1</td><td>4.478</td><td>3.844</td><td>.634</td><td>4.472</td><td>(.010)</td><td>.628</td><td>.006</td></tr>
<tr><td>36</td><td>.20</td><td>2</td><td>4.840</td><td>3.763</td><td>1.077</td><td>4.821</td><td>(.012)</td><td>1.058</td><td>.019</td></tr>
<tr><td>36</td><td>.40</td><td>1</td><td>7.101</td><td>6.711</td><td>.390</td><td>7.091</td><td>(.020)</td><td>.380</td><td>.010</td></tr>
<tr><td>36</td><td>.40</td><td>2</td><td>8.508</td><td>7.700</td><td>.808</td><td>8.488</td><td>(.024)</td><td>.788</td><td>.020</td></tr>
<tr><td>38</td><td>.20</td><td>1</td><td>3.250</td><td>2.852</td><td>.398</td><td>3.244</td><td>(.009)</td><td>.392</td><td>.006</td></tr>
<tr><td>38</td><td>.20</td><td>2</td><td>3.745</td><td>2.991</td><td>.754</td><td>3.735</td><td>(.011)</td><td>.744</td><td>.010</td></tr>
<tr><td>38</td><td>.40</td><td>1</td><td>6.148</td><td>5.834</td><td>.314</td><td>6.139</td><td>(.019)</td><td>.305</td><td>.009</td></tr>
<tr><td>38</td><td>.40</td><td>2</td><td>7.670</td><td>6.979</td><td>.691</td><td>7.669</td><td>(.022)</td><td>.690</td><td>.001</td></tr>
<tr><td>40</td><td>.20</td><td>1</td><td>2.314</td><td>2.066</td><td>.248</td><td>2.313</td><td>(.009)</td><td>.247</td><td>.001</td></tr>
<tr><td>40</td><td>.20</td><td>2</td><td>2.885</td><td>2.356</td><td>.529</td><td>2.879</td><td>(.010)</td><td>.523</td><td>.006</td></tr>
<tr><td>40</td><td>.40</td><td>1</td><td>5.312</td><td>5.060</td><td>.252</td><td>5.308</td><td>(.018)</td><td>.248</td><td>.004</td></tr>
<tr><td>40</td><td>.40</td><td>2</td><td>6.920</td><td>6.326</td><td>.594</td><td>6.921</td><td>(.022)</td><td>.595</td><td>−.001</td></tr>
<tr><td>42</td><td>.20</td><td>1</td><td>1.617</td><td>1.465</td><td>.152</td><td>1.617</td><td>(.007)</td><td>.152</td><td>.000</td></tr>
<tr><td>42</td><td>.20</td><td>2</td><td>2.212</td><td>1.841</td><td>.371</td><td>2.206</td><td>(.010)</td><td>.365</td><td>.006</td></tr>
<tr><td>42</td><td>.40</td><td>1</td><td>4.582</td><td>4.379</td><td>.203</td><td>4.588</td><td>(.017)</td><td>.209</td><td>−.006</td></tr>
<tr><td>42</td><td>.40</td><td>2</td><td>6.248</td><td>5.736</td><td>.512</td><td>6.243</td><td>(.021)</td><td>.507</td><td>.005</td></tr>
<tr><td>44</td><td>.20</td><td>1</td><td>1.110</td><td>1.017</td><td>.093</td><td>1.118</td><td>(.007)</td><td>.101</td><td>−.008</td></tr>
<tr><td>44</td><td>.20</td><td>2</td><td>1.690</td><td>1.429</td><td>.261</td><td>1.675</td><td>(.009)</td><td>.246</td><td>.015</td></tr>
<tr><td>44</td><td>.40</td><td>1</td><td>3.948</td><td>3.783</td><td>.165</td><td>3.957</td><td>(.017)</td><td>.174</td><td>−.009</td></tr>
<tr><td>44</td><td>.40</td><td>2</td><td>5.647</td><td>5.202</td><td>.445</td><td>5.622</td><td>(.021)</td><td>.420</td><td>.025</td></tr>
</tbody></table></div>
<p class="source">Source: Longstaff and Schwartz (2001).</p>
<p>The two methods agree closely: 16 of the 20 differences are at most 0.01 in absolute value, and LSM standard errors range from 0.007 to 0.024. LSM approximates American values well.</p>
`
    },
    {
      id: 'autocall-hedge',
      title: 'The autocall desk, Greek by Greek',
      body: String.raw`
<p><strong>Smart gaps.</strong> Autocalls are yield products: the client risks his capital for an attractive coupon. He is <strong>short a put</strong> (usually a down-and-in put, PDI) and receives coupon + 100% if the underlying touches the <strong>trigger barrier</strong>; the product then stops (and the PDI disappears). LSM helps here: at each trigger observation date it compares current and continuation values, so the trader can pick the gap direction (the shift applied to the barrier to smooth the payoff) <strong>path by path</strong>.</p>
<figure class="fig" data-fig="autocall-life"></figure>
<p>Now take an autocall with an ATM PDI with American barrier, PDI and trigger on the <strong>worst</strong> of a basket, seen from the <strong>trading desk that sells it</strong> (not the client who buys it).</p>
<dl class="greek-list">
  <dt>Delta</dt><dd>Negative, since the desk is long the put, and more negative as spot falls. It is split across the underlyings according to their probability of being the worst, which depends on relative performance, implied correlation, forwards, implied vols.</dd>
  <dt>Gamma</dt><dd>The trader is long gamma, but he must sell options to hedge his vega. On worst-of autocalls, delta depends on the indices' performance: with very high correlation, if one index breaks away (say upwards), its gamma collapses and the aggregate position (with the short puts) can briefly be gamma negative on that underlying.</dd>
  <dt>Around the PDI barrier</dt><dd>Once the American PDI barrier is hit, the structure is a deep ITM put: little vega, delta close to −1, very little gamma.</dd>
  <dt>Vega</dt><dd>Long vega, more so for long maturities. On worst-ofs, vega concentrates on the stocks most likely to be the worst.</dd>
  <dt>Vanna (dvega/dspot) negative</dt><dd>As spot falls, vega first rises (the PDI is more likely to activate), up to a peak, then falls because hitting the barrier becomes likely, and after the hit vega is small (deep ITM put). So vanna is usually negative (vega rises when spot falls) and can turn positive near the barrier.</dd>
  <dt>Vomma (dvega/dvol) negative</dt><dd>Higher vol raises the probability of hitting the PDI barrier and/or the trigger, which lowers vega: deep ITM put in the first case, deactivated put in the second. But if spot is already above the trigger, vomma can be positive: higher vol lowers the probability of autocalling, which raises vega.</dd>
</dl>
<div class="lab" data-lab="autocall-vega"></div>
<dl class="greek-list">
  <dt>Vega hedge</dt><dd>At strike date the desk sells puts to hedge its vega, usually 80% puts to match the PDI's vega profile. When spot falls, the autocall's vega grows faster than the short puts', so the trader sells more puts. Below the vega peak, the autocall's vega falls and he buys puts back. The expected life (<em>fugit</em>) lengthens as spot falls, because the underlyings move away from the trigger.</dd>
  <dt>Forward: dividends and repo</dt><dd>Delta is negative, so the desk is <strong>long dividends and long repo</strong>: a rise lowers the forward and raises the product's value for the desk (the PDI is worth more). As spot falls, the desk sells dividends to hedge, more so the longer the residual life.</dd>
  <dt>Interest rates</dt><dd>Short delta makes the desk short the rates of the underlyings' currencies (higher rates raise the forward and lower the put). But on a note the desk is short a zero-coupon in the product currency, hence long rates (higher rates lower the ZC). For notes the second effect usually wins.</dd>
  <dt>Stochastic rates and equity/rates correlation</dt><dd>On a note, the trader invests the cash across the possible maturities (the autocall dates) according to the recall probabilities. If the product-currency rate and the underlying are strongly correlated, a rally raises short recall probabilities while, for a parallel rate shift, long ZCs fall more than short ones. Rebalancing, the trader sells long ZCs to buy short ones at a cost. Hence the model must diffuse rates with a <strong>conservative</strong> equity/rates correlation (above the reference level).</dd>
  <dt>Equity/equity correlation</dt><dd>Long a put on a worst-of, the desk is <strong>short correlation</strong>.</dd>
  <dt>FX</dt><dd>On a quanto product (product currency domestic, underlying foreign), the desk hedges FX. If its mark-to-market rises (resp. falls), it will receive (resp. pay) a domestic flow: hedge by selling (resp. buying) domestic and buying (resp. selling) foreign. It is also exposed to the FX/underlying correlation: spot down, MTM up, sell domestic; spot up, MTM down, buy domestic. If domestic (against foreign) is positively correlated with spot, the trader buys domestic high and sells it low.</dd>
  <dt>Stochastic volatility</dt><dd>Stochastic vol models are used for forward-smile products (cliquets), because local vol underestimates the forward smile (part IV). Autocalls have forward smile too: having sold puts to hedge vega, if the trigger is hit the desk must buy back puts in the future with a residual maturity. Seen from inception, local vol underprices those paths, so it underestimates the product's price (the equivalent hedge).</dd>
</dl>
<h4>The market impact of banks' autocall books</h4>
<p>Banks' growing autocall positions have pushed <strong>volatilities and the smile down</strong>, because traders sell OTM puts to hedge their vega. They also pushed <strong>implied dividends down</strong>: desks are long dividends and sell them to hedge.</p>
<p>See the <a href="#product-phoenix_autocall">Phoenix autocall</a> and the <a href="#instrument-down-and-in-put">down-and-in put</a> stations.</p>
`
    }
  ],
  drills: [
    { q: 'Explain Longstaff-Schwartz in 60 seconds.', a: 'Simulate paths forward. Go backward from maturity. At each exercise date, on in-the-money paths, regress the discounted realised future cash flows on basis functions of the state (1, S, S²...). The fitted value estimates the continuation value. Exercise where intrinsic ≥ continuation, overwrite the path\'s cash flows, step back. Price = average discounted cash flows. It is a lower bound.' },
    { q: 'Why regress only on in-the-money paths?', a: 'Exercise is only relevant there, and the conditional expectation is smoother on that region, so few basis functions fit it well. Including OTM paths wastes degrees of freedom and biases the fit where it matters.' },
    { q: 'Why is LSM biased low?', a: 'Any exercise rule other than the optimal one yields cash flows that are at most the optimum (Proposition 1). Using the realised cash flows of the estimated rule gives a sub-optimal stopping time, hence a lower bound.' },
    { q: 'An autocall desk: is it long or short dividends? Correlation? Vega?', a: 'Long dividends and repo (short delta through the long PDI), short equity correlation (long a worst-of put), long vega (more so long-dated). Vanna and vomma are usually negative.' },
    { q: 'How have autocalls affected the equity market?', a: 'Desks sell OTM puts to hedge their long vega, which pushes implied vol and skew down. They sell dividends to hedge their long dividend exposure, which pushes implied dividends down.' }
  ],
  checkpoint: [
    { q: 'In the 8-path example, the American put is worth about...', choices: ['0.0564', '0.1144', '0.20'], correct: 1, why: '(0.0585 + 0.8570)/8 ≈ 0.1144, twice the European 0.0564.' },
    { q: 'At t = 1, to build Y you use...', choices: ['the regression estimates of t = 2', 'the cash flows actually realised on each path', 'the European payoffs'], correct: 1, why: 'Realised flows avoid compounding estimation errors.' },
    { q: 'Seen from the trading desk, the vega of an autocall is...', choices: ['long', 'short', 'zero'], correct: 0, why: 'The desk is long the PDI the client sold.' },
    { q: 'Autocall desk and equity/equity correlation:', choices: ['long correlation', 'short correlation', 'insensitive'], correct: 1, why: 'Long a worst-of put: higher correlation makes it cheaper.' },
    { q: 'Increasing the number of basis functions M, the LSM price...', choices: ['should stop increasing once M is large enough', 'always decreases', 'diverges'], correct: 0, why: 'Proposition 1 gives a lower bound: raise M until the value stops rising.' }
  ]
});

COURSE.push({
  id: 'barriers',
  part: 3,
  title: 'Barrier options and correlation products',
  summary: 'Knock-in and knock-out payoffs, in-out parity, why barriers are cheap, the nasty delta and vega near the barrier, closed forms, and correlation signs.',
  minutes: 35,
  lessons: [
    {
      id: 'definitions',
      title: 'Knock-in, knock-out',
      body: String.raw`
<p>Barrier options depend on the path of the underlying relative to one or several levels during their life.</p>
<ul>
  <li><strong>Knock-out</strong> options are vanillas that <strong>disappear</strong> if the underlying reaches a preset level during the observation period: <em>down-and-out</em> if reached by a fall, <em>up-and-out</em> if reached by a rise.</li>
  <li><strong>Knock-in</strong> options only <strong>start to exist</strong> if the underlying reaches a preset level. The premium is paid upfront whether or not the option ever appears: <em>down-and-in</em> or <em>up-and-in</em>.</li>
</ul>
<figure class="fig" data-fig="barrier-gallery"></figure>
<p>With \(K\) the strike, \(S\) the spot and \(H\) the barrier:</p>
<div class="table-scroll"><table class="c-table">
<thead><tr><th>Call</th><th>Pays \(\max(0, S_T - K)\) if</th><th>Put</th><th>Pays \(\max(0, K - S_T)\) if</th></tr></thead>
<tbody>
<tr><td>Down and out \(C_{DO}\)</td><td>\(S_t > H\ \forall t\)</td><td>Up and out \(P_{UO}\)</td><td>\(S_t < H\ \forall t\)</td></tr>
<tr><td>Up and out \(C_{UO}\)</td><td>\(S_t < H\ \forall t\)</td><td>Down and out \(P_{DO}\)</td><td>\(S_t > H\ \forall t\)</td></tr>
<tr><td>Down and in \(C_{DI}\)</td><td>\(\exists t,\ S_t \le H\)</td><td>Up and in \(P_{UI}\)</td><td>\(\exists t,\ S_t \ge H\)</td></tr>
<tr><td>Up and in \(C_{UI}\)</td><td>\(\exists t,\ S_t \ge H\)</td><td>Down and in \(P_{DI}\)</td><td>\(\exists t,\ S_t \le H\)</td></tr>
</tbody></table></div>
<p>Otherwise they pay 0. Some barriers carry a <strong>rebate</strong>, a cash compensation if the option knocks out; it is priced as a binary barrier option.</p>
<ul>
  <li><strong>In-out parity.</strong> Same strike, same barrier: a vanilla is the sum of an "in" and an "out" option, e.g. vanilla call \(= C_{UO} + C_{UI}\).</li>
  <li>The barrier can be monitored continuously (close to close or intraday): an <strong>American</strong> barrier. If monitored on one date only, a <strong>European</strong> barrier. Barriers below are American unless stated otherwise.</li>
</ul>
<div class="lab" data-lab="barrier-payoff"></div>
<h4>Why use barriers</h4>
<ul>
  <li><strong>Price.</strong> A barrier option is cheaper than the vanilla with the same terms.</li>
  <li><strong>Flexibility.</strong> The barrier level tunes the price and the investor's view on spot.</li>
  <li><strong>Exposure to vol and skew.</strong> Some configurations are long gamma while vega negative and short skew.</li>
</ul>
`
    },
    {
      id: 'greeks',
      title: 'Hedging near the barrier',
      body: String.raw`
<p>The main difficulty is the discontinuous payoff at the barrier. Take an <strong>up-and-out call</strong>.</p>
<ul>
  <li><strong>Delta.</strong> Below the barrier it behaves like a vanilla call delta. As spot approaches the barrier, delta falls and turns negative. Gamma can tend to infinity, so the trader rebalances constantly.</li>
  <li><strong>Vega.</strong> Likewise it turns negative near the barrier: more vol raises the probability of hitting the barrier, which would wipe out the holder's gain.</li>
</ul>
<div class="lab" data-lab="cuo-greeks"></div>
<p>The delta is discontinuous near the barrier (infinite gamma), so hedging there is hard. When possible, prefer a <strong>static hedge</strong> (replication) to a dynamic one. For the dynamic hedge, use techniques similar to digitals (rectangle and triangle gaps). The trader will hedge dynamically.</p>
<h4>Closed forms</h4>
<p>Closed forms exist (Merton 1973, Reiner and Rubinstein 1991). For an up-and-in call with \(K < H\) (Hull), no dividends:</p>
\[ C_{UI} = SN(x_1) - Ke^{-rT}N(x_1 - \sigma\sqrt T) - S\left(\frac HS\right)^{2\lambda}\left[N(-y) - N(-y_1)\right] + Ke^{-rT}\left(\frac HS\right)^{2\lambda-2}\left[N(-y + \sigma\sqrt T) - N(-y_1 + \sigma\sqrt T)\right] \]
\[ \lambda = \frac{r + \sigma^2/2}{\sigma^2}, \quad x_1 = \frac{\ln(S/H)}{\sigma\sqrt T} + \lambda\sigma\sqrt T, \quad y = \frac{\ln(H^2/(SK))}{\sigma\sqrt T} + \lambda\sigma\sqrt T, \quad y_1 = \frac{\ln(H/S)}{\sigma\sqrt T} + \lambda\sigma\sqrt T \]
<p>and \(C_{UO} = C_{vanilla} - C_{UI}\). That is the formula behind the charts above.</p>
`
    },
    {
      id: 'correlation',
      title: 'Correlation products',
      body: String.raw`
<p>Exercise: find the sign of each structure's sensitivity to a global rise in correlation. Pick your answer before you reveal it.</p>
<div class="corr-quiz" data-lab="correlation"></div>
`
    }
  ],
  drills: [
    { q: 'Why can a barrier option be long gamma and short vega at the same time?', a: 'Take an up-and-out call far below the barrier: locally it is a call (long gamma). Its vega, though, includes the knock-out effect: more vol means more chance of hitting the barrier and losing everything. Near or above the strike, close enough to the barrier, that effect dominates and vega is negative.' },
    { q: 'Why is a down-and-in put cheaper than the vanilla put?', a: String.raw`In-out parity: \(P = P_{DI} + P_{DO}\) and \(P_{DO} \ge 0\). The DI put only pays on paths that touched the barrier.` },
    { q: 'How would you hedge an up-and-out call close to its barrier?', a: 'Dynamic delta hedging breaks down (delta jumps, gamma explodes). Use a static hedge where possible (sell calls struck at the barrier, reflection-principle replication), or shift the barrier conservatively (a gap) so the hedge is unwound before the real barrier.' },
    { q: 'Worst-of call, best-of call, basket call, dispersion: long or short correlation?', a: 'Worst-of call: long (high correlation lifts the minimum). Best-of call: short (high correlation lowers the maximum). Basket call: long (basket vol rises with correlation). Call dispersion: short (the individual calls do not depend on correlation, the basket call it is short of does).' }
  ],
  checkpoint: [
    { q: 'Vanilla call = ...', choices: ['C_UO + C_UI (same K, H)', 'C_UO − C_UI', 'C_DO + C_UI'], correct: 0, why: 'In-out parity: exactly one of them pays on any path.' },
    { q: 'Up-and-out call, spot just below the barrier. Delta is...', choices: ['close to 1', 'negative', 'zero'], correct: 1, why: 'A rise would knock the option out: value falls as spot rises.' },
    { q: 'A knock-in premium is paid...', choices: ['only if the barrier is hit', 'upfront, whatever happens', 'at maturity'], correct: 1, why: 'The premium is paid at inception.' },
    { q: 'A basket call, when correlation rises...', choices: ['gains', 'loses', 'is insensitive'], correct: 0, why: 'Higher correlation means higher basket volatility.' }
  ]
});
