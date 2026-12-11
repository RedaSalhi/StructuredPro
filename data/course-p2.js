// ============================================
// DESK COURSE · PART II · VANILLA OPTIONS
// ============================================
window.COURSE = window.COURSE || [];

COURSE.push({
  id: 'stochastic',
  part: 2,
  title: 'Stochastic processes and Itô',
  summary: 'Paths and filtrations, the Markov property, the Wiener process, Brownian motion, Itô\'s lemma and the lognormal share price.',
  minutes: 35,
  lessons: [
    {
      id: 'processes',
      title: 'What a stochastic process is',
      body: String.raw`
<p>A stochastic process is a variable, in one or several dimensions, that depends on chance (the state of the world \(\omega\), the set of all states being \(\Omega\)) and on time: a share price, a rate, an index.</p>
<figure class="fig-photo fig-portrait"><img src="assets/img/course/louis-bachelier.jpg" alt="Portrait of Louis Bachelier as a young man" loading="lazy"><figcaption><strong>Louis Bachelier (1870–1946)</strong>His 1900 thesis, <em>Théorie de la spéculation</em>, modelled Paris Bourse prices as a random walk. That was Brownian motion in finance five years before Einstein used it in physics, and an option pricing theory seventy years before Black-Scholes. <span class="img-credit">Unknown photographer · Public domain</span></figcaption></figure>
<p>Formally, a continuous-time process is a measurable map \(X : [0,T] \times \Omega \to \mathbb{R}^n\), where \(\Omega\) is the probability space with a \(\sigma\)-algebra \(\mathcal{F}\) and a probability measure.</p>
<ul>
  <li>The \(\sigma\)-algebra \(I_t\) represents the information available at \(t\).</li>
  <li>Information grows over time: the nested sequence \(I_0 \subseteq I_1 \subseteq \dots \subseteq I_t \subseteq \dots \subseteq I_T = \mathcal{F}\) is a <strong>filtration</strong>.</li>
  <li>We only consider <strong>adapted</strong> processes (\(I_t\)-measurable): for every \(t\), \(X(t, \cdot)\) is known at \(t\).</li>
</ul>
<p>Read \(\omega\) as "the full history of the system between 0 and \(T\)". Two views of the same object:</p>
<ul>
  <li>Fix \(\omega\): \(X(t, \omega) \equiv x_\omega(t)\) is an ordinary function of time, a <strong>path</strong> (trajectory). For a one-dimensional continuous process it is a curve in the plane; in \(n\) dimensions a curve in \(n+1\) dimensions.</li>
  <li>Fix \(t\): \(X(t, \omega) \equiv X_t(\omega)\) is a random variable whose value is only known at \(t\).</li>
</ul>
<figure class="fig" data-fig="two-views"></figure>

`
    },
    {
      id: 'markov',
      title: 'The Markov property',
      body: String.raw`
<p>Markov processes are "memoryless": the latest value holds all the information relevant to the future. <em>The past influences the future only through the present.</em></p>
<p>For any instants \(t_0 < t_1 < \dots < t_{m-1}\) in \([0, T[\) and real numbers \(x_0, \dots, x_{m-1}, x\), the weak Markov property says:</p>
\[ \mathbb{P}\{X(t_m) \le x \mid X(t_0) = x_0, \dots, X(t_{m-1}) = x_{m-1}\} = \mathbb{P}\{X(t_m) \le x \mid X(t_{m-1}) = x_{m-1}\} \]
<figure class="fig" data-fig="markov"></figure>
<div class="desk-note"><strong>On the desk.</strong> Assuming share prices are Markov contradicts technical (chartist) analysis entirely, and agrees with <strong>weak-form market efficiency</strong>: prices already incorporate the history of past prices.</div>
`
    },
    {
      id: 'wiener',
      title: 'Wiener process and Brownian motion',
      body: String.raw`
<p>A <strong>Wiener process</strong> (standard Brownian motion) \(W(t)\) is a Markov process whose increments have mean \(\mu = 0\) and variance per unit of time \(\sigma^2 = 1\), with \(W(0) = 0\). Two properties:</p>
<ul>
  <li>Over a short period \(\Delta t\): \(\Delta W = u\sqrt{\Delta t}\) with \(u \sim \mathcal{N}(0,1)\). So \(\Delta W\) is normal with mean 0 and variance \(\Delta t\).</li>
  <li>Increments over disjoint periods are independent.</li>
</ul>
<p>Split \([0, T]\) into \(N = T/\Delta t\) steps:</p>
\[ W(T) - W(0) = \sum_{i=1}^{N} u_i \sqrt{\Delta t} \]
<p>The \(u_i\) are i.i.d. normal, so the sum is normal with mean 0 and variance \(N\Delta t = T\).</p>
<figure class="fig" data-fig="scaling"></figure>

<h4>Arithmetic Brownian motion</h4>
<p>\(X(t)\) is an arithmetic Brownian motion if:</p>
<ul>
  <li>\(X(t) - X(0) \sim \mathcal{N}(\mu t, \sigma^2 t)\);</li>
  <li>its increments over disjoint periods are independent: for \(0 \le t_1 < t_2 < t_3 < t_4 \le T\), \(X(t_4) - X(t_3)\) is independent of \(X(t_2) - X(t_1)\);</li>
  <li>more generally, the increment over \((s, t)\) is independent of everything that happened up to \(s\) included.</li>
</ul>
<p>Properties:</p>
<ul>
  <li>\(X(t) - X(s) \sim \mathcal{N}(\mu(t-s), \sigma^2(t-s))\): mean and variance proportional to the length of the interval. Two increments over periods of equal length have the same law.</li>
  <li>For \(s < t\): \(\operatorname{Cov}(X(s), X(t)) = \sigma^2 s\).</li>
  <li>Paths are <strong>continuous everywhere and differentiable nowhere</strong>.
    <ul>
      <li>Continuity: for all \(\varepsilon > 0\), \(\lim_{\Delta t \to 0} \mathbb{P}(|\Delta W| > \varepsilon) = 0\), since \(\Delta W\) is centred normal with variance going to 0. No jumps.</li>
      <li>Non-differentiability: \(\Delta X / \Delta t = \mu + \sigma u / \sqrt{\Delta t}\) has no limit when \(\Delta t \to 0\).</li>
    </ul>
  </li>
  <li>Brownian motion is Markov and stationary.</li>
</ul>
\[ \Delta X = \mu\,\Delta t + \sigma\,\Delta W = \mu\,\Delta t + \sigma u \sqrt{\Delta t} \]
<figure class="fig-photo medium"><img src="assets/img/course/perrin-brownian.png" alt="Jagged trajectory of a microscopic particle recorded by Jean Perrin" loading="lazy"><figcaption>Jean Perrin's record of a colloidal particle seen under the microscope, its position noted every 30 seconds and joined by straight lines. Zoom in on any segment and it would be just as jagged: continuous, nowhere differentiable. The measurements earned Perrin the 1926 Nobel Prize in physics. <span class="img-credit">Jean Perrin, <em>Les Atomes</em> (1913), redrawn by ElioPrrl · Public domain</span></figcaption></figure>

`
    },
    {
      id: 'ito',
      title: 'Itô\'s lemma and the lognormal share',
      body: String.raw`
<p>An <strong>Itô process</strong> generalises Brownian motion: the drift \(\mu(t)\) and the diffusion \(\sigma(t)\) are themselves random, because they depend on the information up to \(t\). Take \(dX = \mu(t)\,dt + \sigma(t)\,dW\).</p>
<figure class="fig-photo fig-portrait"><img src="assets/img/course/kiyosi-ito.jpg" alt="Portrait of the mathematician Kiyosi Itô" loading="lazy"><figcaption><strong>Kiyosi Itô (1915–2008)</strong>He built the stochastic integral in the 1940s and published the change-of-variable formula now called Itô's lemma in 1951. Every pricing PDE on this course starts from it. <span class="img-credit">Konrad Jacobs, Erlangen · CC BY-SA 2.0 de</span></figcaption></figure>
<div class="key"><strong>Itô's lemma.</strong> A function \(G(X, t)\) follows
\[ dG = \left(\frac{\partial G}{\partial t} + \frac{\partial G}{\partial X}\mu(t) + \frac{1}{2}\frac{\partial^2 G}{\partial X^2}\sigma^2(t)\right)dt + \frac{\partial G}{\partial X}\sigma(t)\,dW \]</div>
<p>The extra \(\tfrac12 G''\sigma^2\) term exists because \((dW)^2 = dt\): Brownian increments are of order \(\sqrt{dt}\), so the second-order term does not vanish.</p>

<h4>Example: the log of a share price</h4>
<p>Let \(dS = \mu S\,dt + \sigma S\,dW\) with \(\mu, \sigma\) constant, and \(G = \ln S\). Then</p>
\[ \frac{\partial G}{\partial t} = 0, \qquad \frac{\partial G}{\partial S} = \frac{1}{S}, \qquad \frac{\partial^2 G}{\partial S^2} = -\frac{1}{S^2} \]
\[ d\ln S = \left(\frac{1}{S}\mu S - \frac{1}{2}\frac{1}{S^2}\sigma^2 S^2\right)dt + \frac{1}{S}\sigma S\,dW = \left(\mu - \frac{\sigma^2}{2}\right)dt + \sigma\,dW \]
<p>This is an arithmetic Brownian motion. The return between 0 and \(T\), \(\ln(S_T/S_0)\), is normal with mean \((\mu - \tfrac12\sigma^2)T\) and variance \(\sigma^2 T\):</p>
\[ S_T = S_0 \exp\left(\left(\mu - \tfrac12\sigma^2\right)T + \sigma\sqrt{T}\,u\right) \qquad S_T = S_t \exp\left(\left(\mu - \tfrac12\sigma^2\right)(T-t) + \sigma\sqrt{T-t}\,u\right) \]
<p>with \(u \sim \mathcal{N}(0,1)\).</p>

<h4>The dynamics of the underlying</h4>
<p>The underlying follows a <strong>geometric Brownian motion</strong>:</p>
\[ dS = \mu S\,dt + \sigma S\,dW \qquad \text{or} \qquad \frac{dS}{S} = \mu\,dt + \sigma\,dW \]
<ul>
  <li>\(\mu\) is the annualised return the investor earns over a short period. It is higher the riskier the asset and the higher the rates. <strong>Option prices do not depend on \(\mu\).</strong></li>
  <li>\(\sigma\) is the volatility, and it drives option prices.</li>
</ul>
<p>The trend is the drift; the random shock, drawn every \(dt\), is larger when volatility is higher. This is the <em>lognormal hypothesis</em>.</p>
<div class="lab" data-lab="gbm"></div>
`
    }
  ],
  drills: [
    { q: 'Why is there a ½σ² in d ln S?', a: String.raw`Itô's lemma: \(\ln\) is concave and \((dW)^2 = dt\), so the second-order term \(\tfrac12 G''\sigma^2S^2 = -\tfrac12\sigma^2\) survives. Equivalently, the median of \(S_T\) is \(S_0e^{(\mu - \sigma^2/2)T}\), below the mean \(S_0e^{\mu T}\).` },
    { q: 'What is Cov(W_s, W_t) for s < t?', a: String.raw`\(s\) (or \(\sigma^2 s\) for a Brownian motion with volatility \(\sigma\)). Write \(W_t = W_s + (W_t - W_s)\): the increment is independent of \(W_s\), so the covariance is \(\operatorname{Var}(W_s) = s\).` },
    { q: 'Is a Brownian path differentiable?', a: String.raw`No. \(\Delta X/\Delta t = \mu + \sigma u/\sqrt{\Delta t}\) explodes as \(\Delta t \to 0\). It is continuous everywhere and differentiable nowhere.` },
    { q: 'What does Markov mean, and what does it say about chartism?', a: 'The future depends on the past only through the present value. If prices are Markov, past patterns carry no extra information: chartist analysis is useless. This is weak-form efficiency.' }
  ],
  checkpoint: [
    { q: 'W is a standard Wiener process. W(4) − W(0) has variance...', choices: ['2', '4', '16'], correct: 1, why: 'The variance is N Δt = T = 4.' },
    { q: 'Under dS = μS dt + σS dW, ln(S_T/S_0) has mean...', choices: ['μT', '(μ − σ²/2)T', '(μ + σ²/2)T'], correct: 1, why: 'Itô adds −σ²/2 to the drift of the log.' },
    { q: 'Which parameter does NOT enter option prices?', choices: ['σ', 'r', 'μ'], correct: 2, why: 'The hedging argument removes the drift μ; only r and σ remain.' }
  ]
});

COURSE.push({
  id: 'black-scholes',
  part: 2,
  title: 'The Black-Scholes model',
  summary: 'Assumptions, the replication PDE, the formulas, risk neutrality, the integral proof, the at-the-money shortcut, quanto, dividends, FX and the binomial tree.',
  minutes: 50,
  lessons: [
    {
      id: 'assumptions',
      title: 'Assumptions',
      body: String.raw`
<p>Black-Scholes values options in continuous time under these assumptions:</p>
<ul>
  <li>The market is open continuously and there are no transaction costs.</li>
  <li>The risk-free rate \(r\) is constant and the same for all maturities.</li>
  <li>The options are European.</li>
  <li>The underlying is a spot asset paying nothing between today and maturity.</li>
  <li>Short selling the underlying is allowed.</li>
  <li>The volatility of the underlying is constant.</li>
  <li>The price follows a geometric Brownian motion: \(\dfrac{dS_t}{S_t} = \mu\,dt + \sigma\,dW_t\).</li>
</ul>
<p>\(\mu\) is the trend (the return of the underlying), \(\sigma\) the diffusion (the volatility), \(W_t\) a standard Brownian motion with i.i.d. \(\mathcal{N}(0,1)\) normalised increments.</p>
<p>In practice these assumptions are relaxed depending on the option: dividends \(D\) (Merton), moving volatility (local and stochastic volatility, part IV), sometimes stochastic rates.</p>
<div class="fig-pair"><figure class="fig-photo fig-portrait"><img src="assets/img/myron-scholes.jpg" alt="Myron Scholes in 2008" loading="lazy"><figcaption><strong>Myron Scholes</strong>Wrote the 1973 formula with Fischer Black. <span class="img-credit">Lindau 2008 · CC BY-SA 3.0</span></figcaption></figure><figure class="fig-photo fig-portrait"><img src="assets/img/robert-merton.jpg" alt="Robert C. Merton" loading="lazy"><figcaption><strong>Robert C. Merton</strong>Gave it its continuous-time foundations. Both received the 1997 Nobel Memorial Prize; Black had died in 1995. <span class="img-credit">Digarnick · Public domain</span></figcaption></figure></div>

`
    },
    {
      id: 'pde',
      title: 'The pricing PDE, by replication',
      body: String.raw`
<p>Idea: among all <strong>self-financing</strong> strategies, find the one that replicates the call (or put) and whose value is a deterministic function \(\pi(t, S_t)\). Such a portfolio of underlying and risk-free asset exists and its value at \(T\) equals the payoff. With no arbitrage, the option is worth the replicating portfolio at every instant.</p>
<p>Let \(\pi_t\) be a portfolio holding \(\delta_t\) shares; the rest, \(\pi_t - \delta_t S_t\), is invested risk-free. Without changing its composition between \(t\) and \(t + dt\):</p>
\[ d\pi_t = (\pi_t - \delta_t S_t)\,r\,dt + \delta_t\,dS_t \]
<p>Self-financing means any purchase of shares is paid out of the risk-free part and any sale goes back into it, so this equation holds even when the composition changes. Together with the initial wealth \(\pi_0\), the process \((\delta_t)\) fully defines the strategy.</p>
<p>Now choose \(\pi(t, S)\) smooth enough (once differentiable in \(t\), twice in \(S\)) and apply Itô:</p>
\[ d\pi = \left(\frac{\partial \pi}{\partial t} + \frac{\partial \pi}{\partial S}\mu S + \frac12\frac{\partial^2 \pi}{\partial S^2}\sigma^2 S^2\right)dt + \frac{\partial \pi}{\partial S}\sigma S\,dW = \left(\frac{\partial \pi}{\partial t} + \frac12\frac{\partial^2 \pi}{\partial S^2}\sigma^2 S^2\right)dt + \frac{\partial \pi}{\partial S}dS \]
<p>Identify with \(d\pi = (\pi - \delta S)r\,dt + \delta\,dS\), separating the deterministic and the random parts:</p>
\[ \delta = \frac{\partial \pi}{\partial S} \qquad \frac{\partial \pi}{\partial t} + \frac12\frac{\partial^2 \pi}{\partial S^2}\sigma^2 S^2 = (\pi - \delta S)\,r \]
<div class="key"><strong>Black-Scholes PDE.</strong> The premium \(O(t, S_t)\) of a European option solves
\[ \frac{\partial O}{\partial t} + rS\frac{\partial O}{\partial S} + \frac12\sigma^2 S^2\frac{\partial^2 O}{\partial S^2} = rO \]
with terminal condition \(O(T, S_T) = \max(S_T - K, 0)\) for a call, \(\max(K - S_T, 0)\) for a put. The replicating strategy holds \(\delta_t = \partial O/\partial S_t\) shares, starting from \(\pi_0 = O(0, S_0)\).</div>
<figure class="fig" data-fig="replication"></figure>
<h4>Remarks</h4>
<ul>
  <li>The PDE does not contain the drift \(\mu\).</li>
  <li>No arbitrage comes from the <strong>local redundancy</strong> of three assets: option, underlying, risk-free. Over \((t, t+dt)\) any of them can be synthesised by a suitable mix of the other two. Rebalancing continuously, and chaining the infinitesimal intervals, gives replication over all of \((t, T)\).</li>
  <li>One could equally synthesise the risk-free asset with the option and the underlying, which was Black and Scholes' original approach: the portfolio \(\delta\) shares and \(-1\) call has no \(dW\) term, so with no arbitrage it earns \(r\), which leads straight to the PDE.</li>
  <li>The value of the model is that it gives a <strong>dynamic hedging strategy</strong> that replicates the payoff in a self-financing way, by cancelling the risk source \(S_t\) with an opposite dynamic position \(\delta_t\). To cancel several independent risk sources, take dynamic positions on each: that is the founding principle of dynamic hedging in trading.</li>
  <li>The quantity to hold is the derivative of the price with respect to the risk source. For products with several risk factors, the derivatives with respect to each source give the hedge quantities. This is <strong>risk analysis</strong>, and it is what lets trading hedge complex products.</li>
</ul>
`
    },
    {
      id: 'formulas',
      title: 'The formulas',
      body: String.raw`
\[ C(t, S_t) = S_t N(d_1) - K e^{-r(T-t)} N(d_2) \qquad P(t, S_t) = K e^{-r(T-t)} N(-d_2) - S_t N(-d_1) \]
\[ d_1 = \frac{\ln(S_t/K) + (r + \frac12\sigma^2)(T-t)}{\sigma\sqrt{T-t}} \qquad d_2 = d_1 - \sigma\sqrt{T-t} \]
<p>Black and Scholes proved them with a change of variables that turns the PDE into the heat equation, whose solution is known in physics. A second route computes the discounted expected payoff with integrals: that is the proof below.</p>
<div class="lab" data-lab="bs-pricer"></div>
`
    },
    {
      id: 'risk-neutral',
      title: 'Risk neutrality and the integral proof',
      body: String.raw`
<p>The expected growth rate \(\mu\) of the underlying does not appear in the price; only \(r\) does. Hence the idea: the formula, which links the option to the underlying and to \((\sigma, r, T)\) in the real world, also holds in a virtual <strong>risk-neutral</strong> world where every risk premium is zero and every expected return equals the risk-free rate.</p>
<p>In that world, prices are simply expectations of payoffs discounted at the risk-free rate. Computations are easier there and the pricing formulas are identical, so we compute as if the world were risk-neutral. This world exists because self-financing dynamic hedges exist: we can be neutral to risk because we can hedge it perfectly. But <strong>risk-neutral probabilities of future events differ from real-world ones</strong>.</p>

<details class="proof"><summary>Proof of the call formula by integration</summary>
<p>Under the risk-neutral probability \(\mathbb{Q}\), \(\dfrac{dS_t}{S_t} = r\,dt + \sigma\,dW^{\mathbb{Q}}_t\), and the call is the discounted expected payoff:</p>
\[ C(t, S_t) = \mathbb{E}^{\mathbb{Q}}\left[\max(S_T - K, 0)\,e^{-r(T-t)} \mid S_t\right], \qquad S_T = S_t\,e^{(r - \frac{\sigma^2}{2})(T-t) + \sigma\sqrt{T-t}\,u},\ u \sim \mathcal{N}(0,1) \]
\[ C = \int_{-\infty}^{+\infty} \max\left(S_t e^{(r-\frac{\sigma^2}{2})(T-t) + \sigma\sqrt{T-t}\,u} - K, 0\right) e^{-r(T-t)} \frac{1}{\sqrt{2\pi}}e^{-u^2/2}\,du \]
<p>The payoff is zero when the option ends out of the money: \(\ln S_t + (r - \frac{\sigma^2}{2})(T-t) + \sigma\sqrt{T-t}\,u < \ln K\), i.e. \(u < -d_2\) with</p>
\[ d_2 = \frac{\ln(S_t/K) + (r - \frac{\sigma^2}{2})(T-t)}{\sigma\sqrt{T-t}} \]
<p>So \(C = I_1 - I_2\) with</p>
\[ I_1 = \int_{-d_2}^{+\infty} S_t\,e^{(r-\frac{\sigma^2}{2})(T-t) + \sigma\sqrt{T-t}\,u}\,e^{-r(T-t)}\frac{e^{-u^2/2}}{\sqrt{2\pi}}du \qquad I_2 = \int_{-d_2}^{+\infty} K e^{-r(T-t)}\frac{e^{-u^2/2}}{\sqrt{2\pi}}du \]
<p><strong>\(I_2\).</strong> By symmetry of the normal law, \(I_2 = K e^{-r(T-t)}\int_{-\infty}^{d_2}\frac{e^{-u^2/2}}{\sqrt{2\pi}}du = K e^{-r(T-t)}N(d_2)\).</p>
<p><strong>\(I_1\).</strong> The \(\pm r(T-t)\) cancel and \(S_t\) comes out:</p>
\[ I_1 = S_t \int_{-d_2}^{+\infty}\frac{1}{\sqrt{2\pi}}e^{-\frac{u^2 + \sigma^2(T-t) - 2\sigma\sqrt{T-t}\,u}{2}}du, \qquad u^2 + \sigma^2(T-t) - 2\sigma\sqrt{T-t}\,u = (u - \sigma\sqrt{T-t})^2 \]
<p>Set \(v = u - \sigma\sqrt{T-t}\) and \(d_1 = d_2 + \sigma\sqrt{T-t}\):</p>
\[ I_1 = S_t\int_{-d_1}^{+\infty}\frac{e^{-v^2/2}}{\sqrt{2\pi}}dv = S_t N(d_1) \]
<p>Hence \(C(t, S_t) = S_t N(d_1) - K e^{-r(T-t)}N(d_2)\).</p>
</details>
<figure class="fig" data-fig="q-density"></figure>
<div class="desk-note"><strong>On the desk.</strong> Read the formula as two legs: \(N(d_2)\) is the risk-neutral probability of exercise, and \(S_tN(d_1)\) is the value of receiving the share in the exercise states. Interviewers love "what is \(N(d_2)\)?"</div>
`
    },
    {
      id: 'atmf',
      title: 'At the money forward: 0.4 S σ √T',
      body: String.raw`
<p>When the strike is at the money forward, \(K = S_t e^{r(T-t)}\):</p>
\[ \text{call} \approx \text{put} \approx 0.4\,S_t\,\sigma\sqrt{T-t} \]
<details class="proof" open><summary>Proof with a first-order expansion</summary>
<p>With \(K = S_t e^{r(T-t)}\), \(\ln(S_t/K) = -r(T-t)\), so \(C = S_t(N(d_1) - N(d_2))\) and \(d_1 = 0.5\,\sigma\sqrt{T-t} = -d_2\). Hence</p>
\[ C = S_t(N(d_1) - N(-d_1)) = S_t(2N(d_1) - 1) \]
<p>Since \(d_1 > 0\), \(N(d_1) = 0.5 + \int_0^{d_1}\frac{e^{-x^2/2}}{\sqrt{2\pi}}dx\). Taylor's formula on the primitive of \(e^{-x^2/2}\) around 0 gives</p>
\[ N(d_1) = 0.5 + \frac{1}{\sqrt{2\pi}}\left(d_1 - \frac{d_1^3}{6} + \dots\right) \]
<p>Stop at order 1 and use \(1/\sqrt{2\pi} \approx 0.4\): \(C \approx S_t(2(0.5 + 0.4\,d_1) - 1) = 0.8\,S_t d_1 = 0.4\,S_t\sigma\sqrt{T-t}\).</p>
<p>By parity, at the money forward \(C = P\), so the put has the same approximation.</p>
</details>
<figure class="fig" data-fig="atmf"></figure>
<div class="desk-note"><strong>On the desk.</strong> Mental pricing in an interview: a 1-year ATM option on a stock at 100 with 20% vol is worth about \(0.4 \times 100 \times 0.2 = 8\). The exact Black-Scholes value with zero rates is 7.97.</div>
`
    },
    {
      id: 'quanto',
      title: 'Quanto and composite options',
      body: String.raw`
<p>Write \(X^{f/d}_t\) for the exchange rate that converts the foreign currency \(f\) into the domestic currency \(d\) (domestic units per foreign unit). Garman-Kohlhagen gives its risk-neutral dynamics in the domestic world:</p>
\[ \frac{dX^{f/d}_t}{X^{f/d}_t} = (r^d_t - r^f_t)\,dt + \sigma^X_t\,dW^d_t \]
<p>This is Black-Scholes with the foreign rate playing the role of a dividend: the FX forward is \(\text{fwdFX}_t = e^{(r^d - r^f)(T-t)}FX_t\), or \(X_0\,ZC^f(0,T)/ZC^d(0,T)\) by a simple no-arbitrage argument.</p>
<p>The domestic price at \(t\) of a foreign flow \(S^f_T\) is \(\mathbb{E}^d\!\left[X^{f/d}_T S^f_T\right]\) once discounted, since the foreign flow has to be converted. The same flow can be obtained by a foreign portfolio valued in foreign currency and converted at \(t\); by no arbitrage, \(\mathbb{E}^d\!\left[X_T S^f_T\right] = X_0\,\mathbb{E}^f\!\left[S^f_T\right]\) (up to discounting). From there we get the domestic dynamics.</p>
<p>Itô's product rule for the converted asset \(X_T S^f_T\):</p>
\[ \frac{d(XS^f)}{XS^f} = \frac{dX}{X} + \frac{dS^f}{S^f} + \left\langle\frac{dX}{X}, \frac{dS^f}{S^f}\right\rangle, \qquad dW^S\,dW^d = \rho_{X,S}\,dt \]
<p>so the covariance term \(\rho_{X,S}\,\sigma^S\sigma^X\,dt\) appears. The sum of two correlated Brownian motions is a Brownian motion with volatility</p>
\[ \tilde\sigma = \sqrt{(\sigma^X)^2 + (\sigma^S)^2 + 2\rho_{X,S}\sigma^X\sigma^S} \qquad (\operatorname{Var}(X+Y) = \operatorname{Var}X + \operatorname{Var}Y + 2\operatorname{Cov}(X,Y)) \]
<div class="key"><strong>The quanto adjustment.</strong> \(X_TS^f_T\) is a domestic traded asset, so under the domestic risk-neutral measure its drift must be exactly \(r^d\). Plugging the foreign-measure dynamics of \(S^f\) (drift \(r^f\)) would give \(r^d + \rho_{X,S}\sigma^S\sigma^X\): too much by the covariance term. Under the domestic measure the share therefore drifts at
\[ \mu^{d}_S = r^f - \rho_{X,S}\,\sigma^S\sigma^X \]
The term \(\rho_{X,S}\sigma^S\sigma^X\) is the <strong>quanto adjustment</strong>. It lets you treat the product as a standard underlying and apply Black-Scholes:
<ul>
  <li><strong>Composite</strong> option (payoff on \(X_TS_T\), paid in domestic): Black-Scholes on \(XS\) with drift \(r^d\) and volatility \(\tilde\sigma\).</li>
  <li><strong>Quanto</strong> option (payoff on \(S_T\) in foreign units, paid in domestic at a fixed rate): Black-Scholes on \(S\) with volatility \(\sigma^S\) and the drift lowered by \(\rho_{X,S}\sigma^S\sigma^X\), discounted at \(r^d\).</li>
</ul></div>
<figure class="fig" data-fig="quanto"></figure>
<div class="desk-note"><strong>On the desk.</strong> If the share and the foreign currency are positively correlated (\(\rho > 0\)), the quanto forward is lower than the plain forward: a quanto call is cheaper. The desk is exposed to that correlation: see the <a href="#instrument-quanto">quanto option</a> station and the autocall FX risks in module 9.</div>
`
    },
    {
      id: 'dividends-fx',
      title: 'Dividends (Merton) and FX (Garman-Kohlhagen)',
      body: String.raw`
<p>After each dividend the share drops by the amount paid: that cash is no longer part of the company, so its market value falls. In the model we can assume the dividend is paid <strong>continuously</strong> as a proportion \(q\) of the price, which lowers the drift by \(qS\,dt\):</p>
\[ dS = (r - q)S\,dt + \sigma S\,dW \]
\[ C = S_te^{-q(T-t)}N(d_1) - Ke^{-r(T-t)}N(d_2) \qquad P = Ke^{-r(T-t)}N(-d_2) - S_te^{-q(T-t)}N(-d_1) \]
\[ d_1 = \frac{\ln(S_t/K) + (r - q + \frac12\sigma^2)(T-t)}{\sigma\sqrt{T-t}} \qquad d_2 = d_1 - \sigma\sqrt{T-t} \qquad \text{Forward}(T, S_t) = S_te^{(r-q)(T-t)} \]
<p>In practice dividends are discrete. Continuous yields are used in modelling because they give closed forms, and to estimate dividends far out (beyond two years) where the market gives no reliable information. <strong>The model used on desks takes cash (discrete) dividends for the short term (under 2 years) and a continuous yield beyond.</strong></p>

<figure class="fig" data-fig="dividend-drop"></figure>
<h4>Options on FX: Garman-Kohlhagen</h4>
<p>The FX forward is \(\text{fwd}_t = e^{(r_d - r_f)(T-t)}FX_t\).</p>
<details class="proof"><summary>Arbitrage proof</summary>
<p>Suppose \(\text{fwd}_t < e^{(r_d - r_f)(T-t)}FX_t\). With D the domestic and F the foreign currency:</p>
<ol class="steps">
  <li>At \(t\): buy the forward (commit to buy 1 F at \(\text{fwd}_t\) D at \(T\)); borrow \(e^{-r_f(T-t)}\) F (so 1 F to repay at \(T\)); convert them at spot into \(e^{-r_f(T-t)}FX_t\) D; invest at \(r_d\). Total initial flow: zero.</li>
  <li>At \(T\): the deposit pays \(e^{(r_d - r_f)(T-t)}FX_t\) D; pay \(\text{fwd}_t\) D on the forward and receive 1 F; repay the 1 F loan.</li>
</ol>
<p>Terminal flow \(= e^{(r_d - r_f)(T-t)}FX_t - \text{fwd}_t > 0\): an arbitrage. The symmetric trade rules out \(\text{fwd}_t > e^{(r_d-r_f)(T-t)}FX_t\).</p>
</details>
\[ \frac{dFX_t}{FX_t} = (r_d - r_f)\,dt + \sigma^*\,dW^*_t \]
<p>The foreign rate \(r_f\) plays exactly the role of the dividend yield \(q\) in Merton's model.</p>
`
    },
    {
      id: 'binomial',
      title: 'The binomial model',
      body: String.raw`
<p>The binomial model is discrete: it cuts the maturity \(T\) (in years) into \(n\) equal periods \(\Delta t\), \(T = n\Delta t\). The larger \(n\), the closer it gets to the continuous models. Over each step the underlying takes only two values:</p>
\[ S_u = S_tu = S_t\,e^{\sigma\sqrt{\Delta t}} \qquad S_d = S_td = S_t\,e^{-\sigma\sqrt{\Delta t}} \]
<p>The risk-neutral probability of an up move is obtained by imposing that the expected underlying grows at the risk-free rate, \(pS_tu + (1-p)S_td = S_te^{r\Delta t}\):</p>
\[ p = \frac{e^{r\Delta t} - e^{-\sigma\sqrt{\Delta t}}}{e^{\sigma\sqrt{\Delta t}} - e^{-\sigma\sqrt{\Delta t}}} = \frac{e^{rT/n} - d}{u - d} \]
<p>This is the Cox-Ross-Rubinstein tree. The price comes from backward induction from the terminal payoffs:</p>
\[ V^n_i = e^{-r\Delta t}\left(p\,V^{n+1}_{i+1} + (1-p)\,V^{n+1}_i\right) \qquad \text{and for a European} \qquad V_0 = e^{-rT}\sum_{k=0}^{n}\binom{n}{k}p^k(1-p)^{n-k}\,\text{payoff}\left(S_0u^kd^{n-k}\right) \]
<p>Advantages of this version:</p>
<ol>
  <li>It relies on basic mathematics.</li>
  <li>It needs no discount-rate estimation, only the distribution of the underlying's returns.</li>
  <li>It prices American options and, more generally, path-dependent options, because it gives access to the whole path.</li>
  <li>Discrete time is closer to managerial reality, and can be preferred for illiquid underlyings.</li>
</ol>
<div class="lab" data-lab="binomial"></div>
`
    }
  ],
  drills: [
    { q: 'Derive the Black-Scholes PDE.', a: String.raw`Self-financing portfolio \(d\pi = (\pi - \delta S)r\,dt + \delta\,dS\). Itô on \(\pi(t,S)\): \(d\pi = (\pi_t + \tfrac12\sigma^2S^2\pi_{SS})dt + \pi_S\,dS\). Match the \(dS\) terms: \(\delta = \pi_S\). Match the \(dt\) terms: \(\pi_t + rS\pi_S + \tfrac12\sigma^2S^2\pi_{SS} = r\pi\).` },
    { q: 'Price a 6-month ATM call, spot 50, vol 30%, quickly.', a: String.raw`\(0.4 \times 50 \times 0.3 \times \sqrt{0.5} \approx 4.2\).` },
    { q: 'What is N(d2)? And N(d1)?', a: String.raw`\(N(d_2)\) is the risk-neutral probability that the call ends in the money. \(N(d_1)\) is the call's delta; it is also the exercise probability under the measure that uses the share as numéraire.` },
    { q: 'A EUR investor buys a call on a US stock, paid in EUR at a fixed rate 1 USD = 1 EUR. Stock and USD/EUR are positively correlated. Cheaper or dearer than without the quanto?', a: String.raw`Cheaper. The quanto drift is \(r^f - \rho\sigma_S\sigma_X\) with \(\rho > 0\), so the quanto forward is lower and the call is cheaper.` },
    { q: 'Why does the binomial p not depend on μ?', a: 'p is the risk-neutral probability: it is fixed by requiring the expected underlying to grow at r. The real-world probability, which would involve μ, is irrelevant for pricing.' }
  ],
  checkpoint: [
    { q: 'In the Black-Scholes PDE, which term disappears compared with Itô\'s formula?', choices: ['The gamma term', 'The drift μ', 'The rate r'], correct: 1, why: 'Hedging with δ = ∂O/∂S removes the dW and the μ term.' },
    { q: 'ATM-forward option, S = 100, σ = 25%, T = 4 years. Approximate price?', choices: ['10', '20', '40'], correct: 1, why: '0.4 × 100 × 0.25 × √4 = 20.' },
    { q: 'In Garman-Kohlhagen, the foreign rate plays the role of...', choices: ['the volatility', 'the dividend yield', 'the domestic rate'], correct: 1, why: 'The FX forward is FX e^{(r_d − r_f)T}, exactly like S e^{(r − q)T}.' },
    { q: 'In a CRR tree with u = e^{σ√Δt}, the risk-neutral p is...', choices: ['(e^{rΔt} − d)/(u − d)', '1/2', '(u − e^{rΔt})/(u − d)'], correct: 0, why: 'It makes the expected underlying grow at the risk-free rate.' },
    { q: 'Desk models typically use...', choices: ['continuous yields everywhere', 'discrete cash dividends short term, a yield beyond about 2 years', 'no dividends'], correct: 1, why: 'Cash dividends where the market gives information, a yield far out.' }
  ]
});

COURSE.push({
  id: 'greeks',
  part: 2,
  title: 'The Greeks',
  summary: 'Delta, gamma, vega, theta and rho: formulas, shapes, the P&L expansion, the break-even move and how to manage gamma. Full proofs included.',
  minutes: 45,
  lessons: [
    {
      id: 'table',
      title: 'The sensitivity table',
      body: String.raw`
<p>With a dividend yield \(D\), strike \(K\) (Willmott writes \(E\)), \(\tau = T - t\):</p>
\[ d_1 = \frac{\ln(S_t/K) + (r - D + \frac12\sigma^2)\tau}{\sigma\sqrt{\tau}} \qquad d_2 = d_1 - \sigma\sqrt\tau \]
<div class="table-scroll"><table class="c-table greeks">
<thead><tr><th></th><th>Call</th><th>Put</th></tr></thead>
<tbody>
<tr><td><strong>Value</strong> \(V\)</td><td>\(Se^{-D\tau}N(d_1) - Ke^{-r\tau}N(d_2)\)</td><td>\(-Se^{-D\tau}N(-d_1) + Ke^{-r\tau}N(-d_2)\)</td></tr>
<tr><td><strong>Delta</strong> \(\partial V/\partial S\)</td><td>\(e^{-D\tau}N(d_1)\)</td><td>\(e^{-D\tau}(N(d_1) - 1)\)</td></tr>
<tr><td><strong>Gamma</strong> \(\partial^2V/\partial S^2\)</td><td>\(\dfrac{e^{-D\tau}N'(d_1)}{\sigma S\sqrt\tau}\)</td><td>\(\dfrac{e^{-D\tau}N'(d_1)}{\sigma S\sqrt\tau}\)</td></tr>
<tr><td><strong>Theta</strong> \(\partial V/\partial t\)</td><td>\(-\dfrac{\sigma Se^{-D\tau}N'(d_1)}{2\sqrt\tau} + DSN(d_1)e^{-D\tau} - rKe^{-r\tau}N(d_2)\)</td><td>\(-\dfrac{\sigma Se^{-D\tau}N'(-d_1)}{2\sqrt\tau} - DSN(-d_1)e^{-D\tau} + rKe^{-r\tau}N(-d_2)\)</td></tr>
<tr><td><strong>Speed</strong> \(\partial^3V/\partial S^3\)</td><td>\(-\dfrac{e^{-D\tau}N'(d_1)}{\sigma^2S^2\tau}\left(d_1 + \sigma\sqrt\tau\right)\)</td><td>\(-\dfrac{e^{-D\tau}N'(d_1)}{\sigma^2S^2\tau}\left(d_1 + \sigma\sqrt\tau\right)\)</td></tr>
<tr><td><strong>Vega</strong> \(\partial V/\partial\sigma\)</td><td>\(S\sqrt\tau\,e^{-D\tau}N'(d_1)\)</td><td>\(S\sqrt\tau\,e^{-D\tau}N'(d_1)\)</td></tr>
<tr><td><strong>Rho (r)</strong> \(\partial V/\partial r\)</td><td>\(K\tau e^{-r\tau}N(d_2)\)</td><td>\(-K\tau e^{-r\tau}N(-d_2)\)</td></tr>
<tr><td><strong>Rho (D)</strong> \(\partial V/\partial D\)</td><td>\(-\tau Se^{-D\tau}N(d_1)\)</td><td>\(\tau Se^{-D\tau}N(-d_1)\)</td></tr>
</tbody></table></div>
<p class="source">Source: Willmott.</p>
<div class="lab" data-lab="greeks"></div>
`
    },
    {
      id: 'delta',
      title: 'Delta',
      body: String.raw`
<p>Delta is the partial derivative of the premium with respect to the underlying: \(\delta_O = \partial O/\partial S\).</p>
<ul>
  <li>\(\delta_S = 1\).</li>
  <li>A call's delta is between 0 and 1, a put's between −1 and 0, and \(\delta_C = 1 + \delta_P\).</li>
  <li>Ignoring dividends, \(\delta_C = N(d_1)\) and \(\delta_P = -1 + N(d_1)\).</li>
  <li>In absolute value, delta is roughly the risk-neutral probability of ending in the money. That probability is exactly \(\mathbb{P}^{\mathbb{Q}}(S_T > K) = N(d_2)\), and \(d_2 = d_1 - \sigma\sqrt{T-t}\) is close to \(d_1\) for short maturities and low volatilities.</li>
  <li>An ATM option has a delta near 0.5 in absolute value: roughly one chance in two of ending in the money. At the money, with a dividend yield, \(d_1 = \dfrac{(r - D + \sigma^2/2)(T-t)}{\sigma\sqrt{T-t}}\); delta is 0.5 when \(d_1 = 0\). So an ATM call's delta can be slightly above or slightly below 0.5, below in particular when rates and vol are low and the dividend yield is high.</li>
  <li>A deep ITM option has a delta close to 1 in absolute value (it will very probably be exercised); a deep OTM option a delta close to 0.</li>
</ul>
<p>To first order, for a small move \(\Delta S\): \(\Delta O = \delta_O\,\Delta S\). The delta of a portfolio is the sum of the deltas of its parts:</p>
\[ \delta_{ptf} = \sum_{i=1}^{N} n_i\delta_i + n_S \]
<p>with \(n_i\) the quantity of option \(i\) and \(n_S\) the number of shares. As maturity approaches, the delta of an ITM call goes to 1, of an OTM call to 0, and the ATM delta stays near 0.5: the curve becomes a step.</p>
<figure class="fig" data-fig="delta-curves"></figure>

`
    },
    {
      id: 'gamma',
      title: 'Gamma',
      body: String.raw`
<p>Gamma is the derivative of delta with respect to the underlying: \(\Gamma_O = \partial\delta_O/\partial S = \partial^2O/\partial S^2\).</p>
<ul>
  <li>\(\Gamma_S = 0\).</li>
  <li>\(\Gamma_C = \Gamma_P > 0\).</li>
  <li>Gamma peaks around the money forward.</li>
</ul>
<p>To second order: \(\Delta O = \delta_O\,\Delta S + 0.5\,\Gamma_O(\Delta S)^2\). Without convexity (\(\Gamma = 0\)) a move \(\Delta S\) would take the point M to M″ on the tangent; with convexity it goes to M′, higher by \(0.5\,\Gamma(\Delta S)^2\). Portfolio gamma: \(\Gamma_{ptf} = \sum n_i\Gamma_i\).</p>
<figure class="fig" data-fig="gamma-tangent"></figure>
<ul>
  <li>In practice, <strong>being long gamma means you expect a volatile market</strong>: volatility lets you buy and sell spot in your dynamic hedge and finance the theta you pay every day to hold the option.</li>
  <li>If \(S = Ke^{-r(T-t)}\), gamma is highest close to expiry (small \(T - t\)).</li>
  <li>If \(S \ll K\) or \(S \gg K\), gamma is almost zero near expiry, because the premium tends to the payoff.</li>
</ul>
`
    },
    {
      id: 'vega-theta-rho',
      title: 'Vega, theta, rho',
      body: String.raw`
<h4>Vega</h4>
<p>\(\nu_O = \partial O/\partial\sigma\).</p>
<ul>
  <li>\(\nu_S = 0\) and \(\nu_C = \nu_P > 0\).</li>
  <li>Vega is highest around the money forward.</li>
  <li>Vega is proportional to \(\sqrt{T-t}\): it falls as time passes.</li>
</ul>
<p>Portfolio vega: \(\nu_{ptf} = \sum n_i\nu_i\). Unlike gamma, <strong>vega increases with residual maturity</strong>. The sensitivity of vega to implied vol is the <strong>volga</strong> (vomma).</p>

<h4>Theta</h4>
<p>\(\theta_O = \partial O/\partial t\).</p>
<ul>
  <li>\(\theta_S = 0\).</li>
  <li>\(\theta_C\) and \(\theta_P < 0\), with rare exceptions for some deep ITM European puts (negative time value, module 2).</li>
  <li>In absolute value theta is largest around the money.</li>
  <li>For near-the-money options it grows (in absolute value) as expiry approaches.</li>
</ul>
<p>Portfolio theta: \(\theta_{ptf} = \sum n_i\theta_i\).</p>

<figure class="fig" data-fig="greek-shapes"></figure>
<h4>Rho</h4>
<p>\(\rho_O = \partial O/\partial r\), with \(\rho_C > 0\) and \(\rho_P < 0\). Simple reasoning through the forward: higher rates raise the forward, which makes the call dearer and the put cheaper. It is usually small next to the other Greeks.</p>
`
    },
    {
      id: 'pnl-expansion',
      title: 'The P&L expansion and the break-even move',
      body: String.raw`
<p>Over a short interval:</p>
\[ \Delta O = \delta\,\Delta S + 0.5\,\Gamma(\Delta S)^2 + \nu\,\Delta\sigma + \theta\,dt + \rho\,dr \]
<p>For a <strong>delta-hedged</strong> position, ignoring rates and with constant volatility:</p>
\[ \Delta O = 0.5\,\Gamma(\Delta S)^2 + \theta\,dt \]
<ul>
  <li><strong>Case 1, gamma + / theta −:</strong> the position makes money only if the spot move exceeds the break-even.</li>
  <li><strong>Case 2, gamma − / theta +:</strong> the position makes money only if the spot move stays inside the break-even.</li>
</ul>
<div class="key">The break-even of a delta-hedged position over \(\Delta t\) is reached for \(\Delta S \approx S\sigma\sqrt{\Delta t}\) (proof in module 6).</div>
<p>If the implied volatility used to sell an option is realised over its life, maintaining a delta-neutral hedge at every instant costs exactly the option premium.</p>
<div class="lab" data-lab="breakeven"></div>
<h4>Managing gamma</h4>
<ul>
  <li><strong>Gamma +:</strong> sell \(\Gamma\,\Delta S\) shares when the market rises and buy \(\Gamma\,|\Delta S|\) when it falls to get back to delta neutral (sell high, buy low).</li>
  <li><strong>Gamma −:</strong> buy \(|\Gamma|\,\Delta S\) shares when it rises and sell \(|\Gamma\,\Delta S|\) when it falls (buy high, sell low).</li>
  <li>Prefer gamma + when you expect large moves (you earn on the delta hedge), gamma − when you expect small ones (you earn the theta).</li>
</ul>
`
    },
    {
      id: 'proofs',
      title: 'Proofs of the vanilla Greeks',
      body: String.raw`
<p>Black-Scholes call, no dividends: \(C = S_tN(d_1) - Ke^{-r(T-t)}N(d_2)\). Five identities make every proof short (\(N'\) is the standard normal density):</p>
\[ (1)\ S_tN'(d_1) - Ke^{-r(T-t)}N'(d_2) = 0 \qquad (2)\ \frac{\partial d_1}{\partial S_t} = \frac{\partial d_2}{\partial S_t} = \frac{1}{S_t\sigma\sqrt{T-t}} \qquad (3)\ \frac{\partial d_1}{\partial r} = \frac{\partial d_2}{\partial r} = \frac{\sqrt{T-t}}{\sigma} \]
\[ (4)\ \frac{\partial d_1}{\partial t} - \frac{\partial d_2}{\partial t} = \frac{-\sigma}{2\sqrt{T-t}} \qquad (5)\ \frac{\partial d_1}{\partial\sigma} - \frac{\partial d_2}{\partial\sigma} = \sqrt{T-t} \]
<details class="proof"><summary>Proof of identity (1)</summary>
<p>(1) holds iff \(e^{r(T-t)}\dfrac{S_t}{K} = \dfrac{N'(d_2)}{N'(d_1)}\), i.e. \(\ln\dfrac{S_t}{K} + r(T-t) = \dfrac{d_1^2 - d_2^2}{2}\). And</p>
\[ \frac{d_1^2 - d_2^2}{2} = \frac12(d_1 + d_2)(d_1 - d_2) = \frac12\left(2d_1 - \sigma\sqrt{T-t}\right)\sigma\sqrt{T-t} = \ln\frac{S_t}{K} + \left(r + \frac12\sigma^2\right)(T-t) - \frac12\sigma^2(T-t) \]
<p>which is \(\ln(S_t/K) + r(T-t)\). The other identities come from differentiating \(d_1, d_2\) using \(d_1 - d_2 = \sigma\sqrt{T-t}\).</p>
</details>
<div class="key">
\[ \Delta_C = N(d_1) \quad \Gamma_C = \frac{N'(d_1)}{S\sigma\sqrt{T-t}} \quad \Theta_C = -rKe^{-r(T-t)}N(d_2) - \frac{S\sigma N'(d_1)}{2\sqrt{T-t}} \]
\[ \rho_C = (T-t)Ke^{-r(T-t)}N(d_2) \quad \nu_C = S\sqrt{T-t}\,N'(d_1) \quad \frac{\partial C}{\partial K} = -e^{-r(T-t)}N(d_2)\ \text{(dual delta)} \]
</div>
<details class="proof"><summary>Delta</summary>
\[ \Delta_C = N(d_1) + SN'(d_1)\frac{\partial d_1}{\partial S} - Ke^{-r(T-t)}N'(d_2)\frac{\partial d_2}{\partial S} = N(d_1) + \frac{1}{S_t\sigma\sqrt{T-t}}\left(SN'(d_1) - Ke^{-r(T-t)}N'(d_2)\right) = N(d_1) \]
<p>by (2) then (1).</p>
</details>
<details class="proof"><summary>Gamma</summary>
\[ \Gamma_C = \frac{\partial N(d_1)}{\partial d_1}\frac{\partial d_1}{\partial S} = \frac{N'(d_1)}{S\sigma\sqrt{T-t}} \]
</details>
<details class="proof"><summary>Theta</summary>
\[ \Theta_C = SN'(d_1)\frac{\partial d_1}{\partial t} - rKe^{-r(T-t)}N(d_2) - Ke^{-r(T-t)}N'(d_2)\frac{\partial d_2}{\partial t} \]
<p>Using (4), \(\frac{\partial d_2}{\partial t} = \frac{\partial d_1}{\partial t} + \frac{\sigma}{2\sqrt{T-t}}\), then (1):</p>
\[ \Theta_C = -rKe^{-r(T-t)}N(d_2) + \frac{\partial d_1}{\partial t}\left(SN'(d_1) - Ke^{-r(T-t)}N'(d_2)\right) - \frac{S\sigma N'(d_1)}{2\sqrt{T-t}} = -rKe^{-r(T-t)}N(d_2) - \frac{S\sigma N'(d_1)}{2\sqrt{T-t}} \]
</details>
<details class="proof"><summary>Vega</summary>
\[ \nu_C = SN'(d_1)\frac{\partial d_1}{\partial\sigma} - Ke^{-r(T-t)}N'(d_2)\frac{\partial d_2}{\partial\sigma} = \sqrt{T-t}\,Ke^{-r(T-t)}N'(d_2) + \frac{\partial d_1}{\partial\sigma}\left(SN'(d_1) - Ke^{-r(T-t)}N'(d_2)\right) = S\sqrt{T-t}\,N'(d_1) \]
<p>using (5) then (1).</p>
</details>
<details class="proof"><summary>Rho</summary>
\[ \rho_C = SN'(d_1)\frac{\partial d_1}{\partial r} + (T-t)Ke^{-r(T-t)}N(d_2) - Ke^{-r(T-t)}N'(d_2)\frac{\partial d_2}{\partial r} = (T-t)Ke^{-r(T-t)}N(d_2) \]
<p>since \(\partial d_1/\partial r = \partial d_2/\partial r\) by (3), and (1).</p>
</details>
<details class="proof"><summary>Dual delta</summary>
<p>\(d_1 - d_2\) does not depend on \(K\), so \(\frac{\partial d_1}{\partial K} = \frac{\partial d_2}{\partial K} = -\frac{1}{K\sigma\sqrt{T-t}}\) and</p>
\[ \frac{\partial C}{\partial K} = -e^{-r(T-t)}N(d_2) + \frac{\partial d_1}{\partial K}\left(SN'(d_1) - Ke^{-r(T-t)}N'(d_2)\right) = -e^{-r(T-t)}N(d_2) \]
</details>
<p>The reasoning is the same for the vanilla put.</p>
`
    }
  ],
  drills: [
    { q: 'Delta, vega, gamma, and sensitivity to dividends, repo and smile of a call spread (long K1, short K2 > K1)?', a: String.raw`<ul><li><strong>Delta</strong> is positive: \(N(d_1(K_1)) - N(d_1(K_2)) > 0\). It is largest between the strikes.</li><li><strong>Gamma and vega</strong> change sign. They are positive near \(K_1\), negative near \(K_2\), and about zero in the middle.</li><li><strong>Dividends and repo:</strong> higher dividends or repo lower the forward, and the spread loses value. It is short dividends and short repo.</li><li><strong>Smile:</strong> with a negative skew the \(K_1\) vol is above the \(K_2\) vol. The spread is long the lower strike's vol, so a steeper skew raises its value. In the limit it becomes a digital: price \(=\) no-skew price \(-\) vega \(\times\) skew.</li></ul>` },
    { q: 'Why is long gamma associated with paying theta?', a: String.raw`For a delta-hedged position in Black-Scholes with \(r=0\), \(\theta = -\tfrac12\Gamma\sigma^2S^2\). Convexity is paid for with time decay. You make money only if realised moves beat the break-even \(S\sigma\sqrt{\Delta t}\).` },
    { q: 'An ATM call\'s delta is exactly 0.5?', a: String.raw`No. ATM spot gives \(d_1 = (r - D + \sigma^2/2)\sqrt\tau/\sigma\), so delta is slightly above 0.5 in general. It can be below 0.5 with a high dividend yield and low rates and vol. The 50-delta strike is near the forward, not the spot.` },
    { q: 'How do gamma and vega change with maturity?', a: 'ATM gamma rises as expiry approaches (it explodes at the strike). Vega rises with residual maturity (∝ √T). Short-dated options are gamma instruments; long-dated ones are vega instruments.' },
    { q: 'Prove that the call delta is N(d1).', a: String.raw`Differentiate \(C\): \(N(d_1) + \partial_S d_1(SN'(d_1) - Ke^{-r\tau}N'(d_2))\). The bracket is zero by \(SN'(d_1) = Ke^{-r\tau}N'(d_2)\), which comes from \((d_1^2 - d_2^2)/2 = \ln(S/K) + r\tau\).` }
  ],
  checkpoint: [
    { q: 'Γ_call vs Γ_put (same strike, maturity):', choices: ['Γ_call > Γ_put', 'Equal', 'Opposite sign'], correct: 1, why: 'By parity C − P = S − Ke^{−rτ}, which has zero gamma.' },
    { q: 'Vega of an option, as residual maturity grows:', choices: ['rises', 'falls', 'does not change'], correct: 0, why: 'Vega = S√τ N′(d1)e^{−Dτ}: it grows with √τ.' },
    { q: 'Daily vol 1.25% (≈ 20% annual), S = 100. Break-even daily move of a delta-hedged option?', choices: ['about 0.31', 'about 1.25', 'about 20'], correct: 1, why: 'ΔS = Sσ√Δt = 100 × 0.20 × √(1/256) = 1.25.' },
    { q: 'You are short gamma and the stock rallies. To stay delta neutral you...', choices: ['sell shares', 'buy shares', 'do nothing'], correct: 1, why: 'Short gamma: your delta falls as spot rises, so you buy. Buy high, sell low.' },
    { q: 'Rho of a put is...', choices: ['positive', 'negative', 'zero'], correct: 1, why: 'Higher rates raise the forward, which lowers the put.' }
  ]
});

COURSE.push({
  id: 'hedging-vol',
  part: 2,
  title: 'Delta hedging and implied volatility',
  summary: 'The P&L of a delta-hedged book, dollar gamma and path dependency, the smile-adjusted delta, historical vs implied vol, Newton-Raphson, and the shape of the vol surface.',
  minutes: 45,
  lessons: [
    {
      id: 'hedge-pnl',
      title: 'The P&L of a delta hedge',
      body: String.raw`
<p>Delta hedging cancels the option's sensitivity to the underlying by regularly offsetting the delta with a position in the underlying. Once delta is cancelled, three main risks remain: <strong>gamma, theta, vega</strong>.</p>
\[ \text{Daily P\&L} = \text{gamma P\&L} + \text{theta P\&L} + \text{vega P\&L} + \text{"others"} \]
<p>"Others" includes the funding of the underlying (bought when you sell a call, for instance), rate moves, dividends and higher-order sensitivities (vomma, ...). In Greeks:</p>
\[ \text{Daily P\&L} = 0.5\,\Gamma(\Delta S)^2 + \theta\,\Delta t + \nu\,\Delta\sigma + \dots \]
<p>Ignore vol changes and higher orders, and take zero rates: \(\text{Daily P\&L} = 0.5\,\Gamma(\Delta S)^2 + \theta\,\Delta t\).</p>
<p>Express theta through gamma. With zero rates the Black-Scholes PDE reads \(\frac{\partial O}{\partial t} + \frac12\frac{\partial^2O}{\partial S^2}\sigma^2S^2 = 0\), i.e. \(\theta = -0.5\,\Gamma\sigma^2S^2\). So</p>
<div class="key">
\[ \text{Daily P\&L} = 0.5\,\Gamma(\Delta S)^2 - 0.5\,\Gamma\sigma^2S^2\Delta t = 0.5\,\Gamma S^2\left[\left(\frac{\Delta S}{S}\right)^2 - \sigma^2\Delta t\right] \]
For an option seller, \(\Gamma\) takes the sign of the position: \(\text{P\&L} = -0.5\,|\Gamma|S^2\left[\left(\frac{\Delta S}{S}\right)^2 - \sigma^2\Delta t\right]\).</div>
<ul>
  <li>\(\Delta S/S\) is the daily return; its square reads as the <strong>realised variance</strong>.</li>
  <li>\(\sigma^2\Delta t\) is the daily <strong>implied variance</strong>.</li>
  <li>\(0.5\,\Gamma S^2\) is the <strong>dollar gamma</strong>: the weight of gamma and of the share price in the P&L.</li>
</ul>
<p>So the daily P&L of a delta-hedged option is the gap between realised and implied variance, weighted by the dollar gamma. It depends on the gap between implied and realised vol, <strong>and on the path</strong>, which moves gamma and the share price. The break-even \(\Delta S = S\sigma\sqrt{\Delta t}\) of module 5 is where the bracket is zero.</p>
<p>Example (Bossu): sell a call struck at 110 with 30% implied vol, realised vol about 28%. The delta-hedge P&L is still negative, because the dollar gamma and the realised vol rose <em>at the same time</em>. Try it yourself:</p>
<div class="lab" data-lab="delta-hedge"></div>
`
    },
    {
      id: 'smile-delta',
      title: 'Smile-adjusted delta, and digitals',
      body: String.raw`
<p>Volatility and spot are usually negatively correlated. The Black-Scholes delta ignores the smile (vol is constant). A realistic delta has two effects: the direct effect of spot on the price, and the indirect effect of spot on volatility, which moves the price through vega.</p>
\[ \delta = \frac{\partial O}{\partial S} + \frac{\partial O}{\partial\sigma}\frac{\partial\sigma}{\partial S} \]
<p>\(\partial\sigma/\partial S\) is hard to measure; it is approximated by \(\partial\sigma/\partial K\):</p>
\[ \delta_{smile} = \delta_{BS} + \nu_{BS}\,\frac{\partial\sigma}{\partial K} \]
<ul>
  <li>A vanilla's vega is positive, so with a negative spot-vol correlation the smile delta is <strong>below</strong> the Black-Scholes delta.</li>
  <li>With a flat smile the two deltas are equal.</li>
  <li>With a skew (negative slope), the smile delta is below the Black-Scholes delta.</li>
</ul>
<p>The approximation is a rule of thumb: the exact link depends on how the smile is assumed to move with spot (sticky strike, sticky moneyness).</p>
<figure class="fig" data-fig="smile-delta"></figure>
<h4>Same reasoning for a digital call</h4>
\[ C = \lim_{\varepsilon\to0}\frac{C_v(K - \varepsilon) - C_v(K)}{\varepsilon} \]
<p>Without skew, \(C_{noskew} = e^{-rT}\Phi(d_2)\). With the smile, differentiate the vanilla along its own smile:</p>
\[ C = -\frac{dC_v(K, \sigma(K))}{dK} = -\frac{\partial C_v}{\partial K} - \frac{\partial C_v}{\partial\sigma}\frac{\partial\sigma}{\partial K} \qquad\Longrightarrow\qquad C = C_{noskew} - \text{Vega}_v \times \text{Skew} \]
<p>Vanilla vega is positive and the skew is negative, so <strong>the skew increases the price of the digital call</strong>.</p>
`
    },
    {
      id: 'historical',
      title: 'Historical volatility',
      body: String.raw`
<p>Historical volatility is the standard deviation of log-returns:</p>
\[ \sigma_H = \sqrt{\frac{1}{N-1}\sum_{i=1}^{N}(R_i - m_H)^2} \qquad R_i = \ln S_{i+1} - \ln S_i \qquad m_H = \frac1N\sum_{i=1}^{N}R_i \]
<p>With \(p\) periods per year, annualise by \(\sigma_A = \sqrt p\,\sigma_p\).</p>
<figure class="fig" data-fig="realised-vol"></figure>
<p><strong>Why this formula?</strong> For a delta-hedged position (rates ignored, constant vol) the theoretical change is \(d\pi = (\theta + \frac12\Gamma\sigma^2S^2)dt\) and the realised change \(d\pi = \theta\,dt + \frac12\Gamma(\Delta S)^2\). For an option seller:</p>
\[ \text{P\&L}(\sigma) = 0.5\,\Gamma S^2\left(\sigma^2\Delta t - \left(\frac{\Delta S}{S}\right)^2\right) \]
<p>Choosing the implied vol equal to \(\sigma_H\) minimises this P&L in the least-squares sense over the history of returns.</p>
<p>With several underlyings, the P&L becomes, with the <strong>cross gamma</strong> \(\Gamma_{Y,S} = \partial^2O/\partial S\partial Y\):</p>
\[ \text{P\&L} = \tfrac12\Gamma_SS^2\left(\sigma_S^2dt - \tfrac{(\Delta S)^2}{S^2}\right) + \tfrac12\Gamma_YY^2\left(\sigma_Y^2dt - \tfrac{(\Delta Y)^2}{Y^2}\right) + \Gamma_{Y,S}YS\left(\rho\sigma_Y\sigma_Sdt - \tfrac{\Delta S\,\Delta Y}{SY}\right) \]
<p>which gives the formula for historical correlation the same way.</p>
`
    },
    {
      id: 'implied',
      title: 'Implied volatility and Newton-Raphson',
      body: String.raw`
<p>Of the five inputs \(S, K, T, r, \sigma\), only \(\sigma\) is not directly observable. When the market quotes options on the same or similar underlyings, we <strong>invert</strong> Black-Scholes to extract the volatility implied by the quoted price. For a call, each price \(C\) maps to one and only one \(\sigma\), because the pricing function \(F\) is continuous and strictly increasing in \(\sigma\):</p>
\[ C = F(\sigma; x) \iff \sigma = F^{-1}(C; x) \]
<p>where \(x\) gathers the other, observable, inputs. Iterative methods converge fast; Newton-Raphson uses the vega:</p>
\[ \sigma_{n+1} = \sigma_n - \frac{F(\sigma_n; x) - C}{\nu(\sigma_n)} \]
<div class="lab" data-lab="newton"></div>
`
    },
    {
      id: 'surface',
      title: 'Smile, term structure and the vol surface',
      body: String.raw`
<p>Implied vol as a function of strike is the <strong>smile</strong>; as a function of maturity, the <strong>term structure</strong>. In general it is a function \(\sigma_I(K, T)\), drawn in 3D as the <strong>volatility surface</strong> (nappe de volatilité).</p>
<details class="proof" open><summary>Calls and puts share the same implied vol</summary>
<p>By parity (no dividends), with Black-Scholes values \(C_{BS}, P_{BS}\) for some vol and market prices \(C_{MKT}, P_{MKT}\):</p>
\[ C_{BS} + Ke^{-r(T-t)} = P_{BS} + S_t \qquad C_{MKT} + Ke^{-r(T-t)} = P_{MKT} + S_t \qquad\Longrightarrow\qquad C_{BS} - C_{MKT} = P_{BS} - P_{MKT} \]
<p>The Black-Scholes error on the call equals the error on the put. Take the vol (say 20%) that matches \(C_{BS} = C_{MKT}\): then \(P_{BS} = P_{MKT}\). Same strike, same maturity, same implied vol.</p>
</details>
<h4>Reading the shape</h4>
<ul>
  <li><strong>Equity: a decreasing convex curve (the skew).</strong> OTM puts (left) are dearer than OTM calls (right): investors want protection against falls more than they want to bet on rises.
    <ul><li>Another view: realised vol is higher in falling markets. A seller of low-strike options sees his gamma rise in a sell-off, together with high realised vol, so he loses on the delta hedge (frequent rebalancing). He charges a higher implied vol to compensate.</li></ul>
  </li>
  <li><strong>FX: a symmetric convex curve.</strong> Hedging against a rise of EUR/USD is hedging against a fall of USD/EUR, and vice versa.</li>
  <li><strong>The smile flattens with maturity.</strong>
    <ul>
      <li>Longer options have less gamma around the strike, so the "loss on the short gamma hedge" argument is stronger for short maturities.</li>
      <li>Short term, it is easy to see whether a strike sits in the zone of falls or rises (strike 70 with spot 100). Long term, a strike below spot today can end up far above it.</li>
    </ul>
  </li>
  <li><strong>The term structure is usually upward sloping</strong>, like rates: more uncertainty over long periods than short ones. It can invert, especially in a crisis (short-term vol spikes).</li>
</ul>
<div class="lab" data-lab="smile"></div>
`
    }
  ],
  drills: [
    { q: 'You are long a delta-hedged call bought at 20% implied. Realised vol is 25%. Are you sure to make money?', a: String.raw`No. The P&L is \(\sum 0.5\Gamma S^2(r_i^2 - \sigma^2\Delta t)\): it depends on <em>when</em> the big moves happen. If they come when your dollar gamma is small (far from the strike), you can lose even with realised above implied. In expectation you gain, but the outcome is path dependent.` },
    { q: 'Why is the equity smile skewed down?', a: 'Demand for downside protection makes OTM puts dear. Also, realised vol rises in sell-offs exactly when low-strike sellers become shorter gamma, so they charge more vol for low strikes.' },
    { q: 'Implied vol of a call vs a put with the same strike and maturity?', a: 'Identical, by put-call parity: the Black-Scholes pricing error is the same on both, so the same σ fits both market prices.' },
    { q: 'How do you compute implied vol numerically?', a: String.raw`Newton-Raphson: \(\sigma_{n+1} = \sigma_n - (BS(\sigma_n) - C)/\text{vega}(\sigma_n)\). It converges fast because the price is increasing and smooth in \(\sigma\). Starting from the Brenner-Subrahmanyam guess \(\sigma_0 = C/(0.4S\sqrt T)\) helps.` },
    { q: 'Smile-adjusted delta of a call on an equity index vs the BS delta?', a: String.raw`Lower. \(\delta_{smile} = \delta_{BS} + \nu\,\partial\sigma/\partial K\) and the equity skew is negative: when spot rises, vol tends to fall, which takes value away from the call.` }
  ],
  checkpoint: [
    { q: 'The daily P&L of a delta-hedged long option is driven by...', choices: ['realised variance − implied variance, times dollar gamma', 'the drift μ', 'only theta'], correct: 0, why: 'P&L = ½ΓS²[(ΔS/S)² − σ²Δt].' },
    { q: 'For r = 0, the BS PDE links theta and gamma by...', choices: ['θ = ½Γσ²S²', 'θ = −½Γσ²S²', 'θ = −Γ'], correct: 1, why: '∂O/∂t + ½σ²S²∂²O/∂S² = 0.' },
    { q: 'Negative equity skew. A digital call priced with the skew is...', choices: ['cheaper than without', 'dearer than without', 'the same'], correct: 1, why: 'C = C_noskew − Vega × Skew with Skew < 0.' },
    { q: 'The equity smile tends to...', choices: ['steepen with maturity', 'flatten with maturity', 'be symmetric'], correct: 1, why: 'Less gamma near the strike for long maturities, and long-term strikes are not clearly "down" or "up".' }
  ]
});

COURSE.push({
  id: 'strategies',
  part: 2,
  title: 'Option strategies and systematic indices',
  summary: 'Vertical spreads and the slope method, calendar spreads, CPPI, vol target and the VAF, collars, risk reversals and VIX futures rolls.',
  minutes: 40,
  lessons: [
    {
      id: 'static',
      title: 'Static strategies and the slope method',
      body: String.raw`
<table class="c-table">
<thead><tr><th>Strategy</th><th>Slopes between strikes</th><th>Construction</th><th>View</th></tr></thead>
<tbody>
<tr><td>Long straddle</td><td>−1 | +1 around E</td><td>\(+C_E + P_E\)</td><td>Large move, direction unknown</td></tr>
<tr><td>Short straddle</td><td>+1 | −1</td><td>\(-C_E - P_E\)</td><td>Stability; unlimited losses</td></tr>
<tr><td>Long strangle</td><td>−1 | 0 | +1</td><td>\(+P_{E_1} + C_{E_2}\)</td><td>Move of unknown direction, cheaper ("clipped" max loss)</td></tr>
<tr><td>Bull spread</td><td>0 | +1 | 0</td><td>\(+C_{E_1} - C_{E_2}\) or \(+P_{E_1} - P_{E_2}\)</td><td>Moderate rise, limited loss if it falls</td></tr>
<tr><td>Bear spread</td><td>0 | −1 | 0</td><td>\(-C_{E_1} + C_{E_2}\) or \(-P_{E_1} + P_{E_2}\)</td><td>Moderate fall, limited loss if it rises</td></tr>
<tr><td>Long butterfly</td><td>0 | +1 | −1 | 0</td><td>\(+C_{E_1} + C_{E_3} - 2C_{E_2}\) or \(P_{E_1} + P_{E_3} - 2P_{E_2}\)</td><td>Stability, limited loss</td></tr>
<tr><td>Short condor</td><td>0 | −1 | 0 | +1 | 0</td><td>\(-C_{E_1} - C_{E_4} + C_{E_2} + C_{E_3}\) or the same with puts</td><td>Large move of unknown direction, small gains and losses</td></tr>
</tbody></table>
<p class="source">Source: Portait / Poncet. Slopes are those of the payoff between consecutive strikes.</p>
<p><strong>The slope method</strong> builds any static strategy. At maturity a long call adds slope +1 when in the money and 0 otherwise; a long put adds −1 in the money and 0 otherwise; the underlying adds +1 everywhere. With \(n\) options multiply by \(n\). Call spread \(E_1 < E_2\):</p>
<table class="c-table slopes"><thead><tr><th></th><th>below \(E_1\)</th><th>\(E_1\) to \(E_2\)</th><th>above \(E_2\)</th></tr></thead>
<tbody><tr><td>\(+C_{E_1}\)</td><td>0</td><td>+1</td><td>+1</td></tr><tr><td>\(-C_{E_2}\)</td><td>0</td><td>0</td><td>−1</td></tr><tr><td><strong>Result</strong></td><td>0</td><td>+1</td><td>0</td></tr></tbody></table>
<div class="lab" data-lab="builder"></div>
<p>All these combine options with the same underlying and maturity but different strikes: they are <strong>vertical</strong> strategies.</p>
`
    },
    {
      id: 'calendar',
      title: 'Calendar spreads',
      body: String.raw`
<p><strong>Horizontal</strong> strategies (calendar spreads) combine options with the same underlying and strike but different maturities \(T_1 \le T_2\). Buying \(T_2\) and selling \(T_1\) usually costs money: you are <strong>long the calendar</strong> (the \(T_2\) purchase is financed by the \(T_1\) sale).</p>
<ol>
  <li><strong>A bet on the underlying.</strong> All else equal, at the money the short option's time value decays faster than the long one's (see the theta shape). The holder wants spot to stay at the strike: he collects the time value of the short option and hopes the spot is very slightly out of the money at its expiry. The short option then dies worthless and he holds a \(T_2\) option largely financed by the first sale. The calendar loses if spot moves away from the strike, up or down.</li>
  <li><strong>A bet on implied vols.</strong> All else equal, a long calendar gains on a parallel rise of implied vol (for \(T_1\) and \(T_2\)), because vega grows with residual maturity. It also gains if the vol term structure steepens (the \(T_2 - T_1\) vol spread widens).</li>
</ol>
<figure class="fig" data-fig="calendar"></figure>

`
    },
    {
      id: 'cppi',
      title: 'CPPI',
      body: String.raw`
<p>Dynamic strategies are either <strong>discretionary</strong> (a one-off trade on an opportunity: an arbitrage, a directional view) or <strong>systematic</strong> (implemented regularly to play a statistical effect, such as mean reversion). The ones below are not necessarily option strategies.</p>
<p>A <strong>CPPI</strong> (Constant Proportion Portfolio Insurance) is a fund or index mixing <strong>risky assets</strong> (equities) and <strong>safe assets</strong> (risk-free rate products). Two goals: guarantee a level at maturity (e.g. 100% of capital), and maximise return, hence exposure to the risky assets, through dynamic rebalancing.</p>
\[ \text{Risky exposure}(t) = \text{Gearing} \times \frac{NAV(t) - RL(t)}{NAV(t)} \]
<p>\(RL(t)\) is the reference level, the discounted guarantee. Where does the gearing come from?</p>
<ul>
  <li>We want maximum risky exposure while guaranteeing a minimum NAV at maturity, so \(NAV(t) > RL(t)\).</li>
  <li>Over one period (a day), call \(PM_r\) the maximum fall of the risky asset and ignore losses on the safe asset. The maximum loss is \(\text{Exposure}(t) \times PM_r \times NAV(t)\).</li>
</ul>
<p>To always be able to pay the guarantee: \(NAV(t) - \text{Exposure}(t)\times PM_r\times NAV(t) > RL(t)\), so</p>
\[ \text{Exposure}(t) = \frac{1}{PM_r}\times\frac{NAV(t) - RL(t)}{NAV(t)} \]
<p>The gearing is the inverse of \(PM_r\): a 20% maximum fall gives a gearing of 5. \(NAV(t) - RL(t)\) is the <strong>cushion</strong>.</p>
<div class="lab" data-lab="cppi"></div>
<p>The CPPI buys the risky asset when it rises and sells it when it falls: it trades like the replication of a convex payoff, and pays for it through realised volatility. The book calls it <strong>gamma negative</strong> in that sense: it does better in calm markets.</p>
<ul>
  <li><strong>Pros:</strong> capital guarantee (unless a crash falls faster than the cushion); simple, no options needed; systematic; good performance thanks to dynamic allocation, especially in calm markets.</li>
  <li><strong>Cons:</strong> buys high and sells low (poor in very volatile markets); <strong>monetisation risk</strong>: once the cushion is consumed, the CPPI becomes a zero-coupon for good.</li>
</ul>
`
    },
    {
      id: 'vol-target',
      title: 'Vol target and the VAF',
      body: String.raw`
<p>Like a CPPI, a <strong>vol target</strong> is a systematic fund or index made of a risky asset (an equity underlying) and a cash pocket. But the allocation depends on volatility:</p>
<ul>
  <li>maximise the risky exposure when vol is low (usually a rising market);</li>
  <li>cut it when vol is high (usually a falling market).</li>
</ul>
<p>The exposure is proportional to \(\text{VolTarget}/\text{VolRealised}\), so the fund's volatility stays almost constant at the target. Unlike the CPPI there is <strong>no monetisation risk</strong>. It performs badly in a rising market with high vol, or a falling market with low vol (configurations that are rare in developed markets).</p>
<figure class="fig" data-fig="vol-target"></figure>
<p>A structured product on a vol target can offer a "ZC + call" payoff on an underlying with no liquid option market, where the trader could not hedge directly: the volatility is contractual, so the trader replicates the vol target with the dynamic cash/underlying allocation.</p>
<p>Parameters:</p>
<ul>
  <li>Risky exposure: usually between 0% and 100% or 150% (capped).</li>
  <li>Fees: transaction and replication costs.</li>
  <li>Excess return: performance is usually computed net of rates (the risky asset's performance minus 3-month Euribor or Libor).</li>
</ul>
\[ E(t) = \min\left(\text{cap},\ \frac{\text{VolTarget}(t-1)}{\text{VolHisto}(t-1)}\times VAF(t-1)\right) \]
<ul>
  <li>\(E(t)\): risky exposure, between 0% and the cap.</li>
  <li>\(\text{VolTarget}(t-1)\): the target (e.g. 20%), adjusted for transaction costs.</li>
  <li>\(\text{VolHisto}(t-1)\): annualised historical vol, usually over a rolling 50 days.</li>
  <li>\(VAF(t-1)\): the <strong>volatility adjustment factor</strong> smooths exposure changes using the vol realised since launch:</li>
</ul>
\[ VAF(t) = \min\left(\text{cap}_{VAF};\ \max\left(\text{floor}_{VAF};\ \sqrt{\max\left(\frac{ACT(t_0, t_M) - ACT(t_0, t)\times\left(\frac{\text{VolHistoI}(t)}{\text{VolTarget}(t)}\right)^2}{ACT(t, t_M)};\ 0\right)}\right)\right) \]
<p>\(\text{VolHistoI}(t)\) is the historical vol between launch and \(t\), \(ACT(t_1, t_2)\) the number of days between \(t_1\) and \(t_2\), \(t_0\) the launch date and \(t_M\) the VAF maturity. The VAF keeps the variance realised over \([t_0, t_M]\) equal to the target variance: if vol since launch has been too high, future exposure is cut, and vice versa.</p>
`
    },
    {
      id: 'collar-rr',
      title: 'Collars and risk reversals',
      body: String.raw`
<p>An <strong>equity collar</strong>: hold an OTM put and sell an OTM call, usually on top of holding the underlying. Example: 1,000 shares bought at 72, put 70 bought, call 75 sold, net option cost zero. The loss is floored at −$2,000 (below 70) and the gain capped at +$3,000 (above 75).</p>
<p>A <strong>risk reversal</strong>: sell an OTM put and buy an OTM call.</p>
<div class="lab" data-lab="collar"></div>
<p>Exercises (answers in the interview drill): explain the collar payoff at maturity and its sensitivities. When would you offer one to a client, and how would you optimise it? Draw the risk reversal payoff and explain its sensitivities, in particular to the smile.</p>
<p>See the <a href="#instrument-collar">collar</a> and <a href="#instrument-risk-reversal">risk reversal</a> stations.</p>
`
    },
    {
      id: 'vix',
      title: 'Rolling VIX futures',
      body: String.raw`
<p>The S&amp;P 500 <strong>VIX</strong> measures the 30-day implied volatility of S&amp;P options. It is computed from options with a residual maturity between 23 and 37 days: the standard S&amp;P 500 options expiring on the third Friday of the month, and the "weekly" options expiring every other Friday. It averaged about 16 over 2003-2007, spiked to about 80 in 2008, and was back near 15 in 2011.</p>
<p>VIX futures can help an investor who is long the S&amp;P 500: the index is negatively correlated with its volatility, so a long VIX position cushions a fall.</p>
<p>Typical VIX futures roll strategies:</p>
<ul>
  <li>A long position through a basket of VIX futures with a short average maturity (say 3 months).</li>
  <li>Optionally, a short position through a second basket with a shorter average maturity (say 1 month).</li>
  <li>The allocation follows the shape of the VIX futures curve:
    <ul>
      <li><strong>Contango</strong> (upward sloping, the usual case): long VIX futures (protection against a vol rise) plus short shorter VIX futures (carry gain).</li>
      <li><strong>Backwardation</strong> (downward sloping, typical of stressed markets): long VIX futures only (protection plus favourable roll-down).</li>
    </ul>
  </li>
</ul>
<figure class="fig" data-fig="vix-curve"></figure>

`
    }
  ],
  drills: [
    { q: 'Collar: payoff, sensitivities, when to propose it, how to optimise it?', a: String.raw`<p><strong>Payoff.</strong> Long shares, long put 70, short call 75. P&L is floored at \(70 - 72\) and capped at \(75 - 72\) per share, and linear in between.</p>
<p><strong>Sensitivities.</strong></p>
<ul>
<li>Delta is positive but below 1, and lowest near the strikes.</li>
<li>Vega is roughly vega(put) − vega(call). It depends on where spot sits.</li>
<li>Skew: the position is long the put vol and short the call vol. A steeper negative skew makes the put dearer relative to the call. A zero-cost collar then needs a lower call strike.</li>
<li>Dividends and repo: long the put and short the call means short the forward, so higher dividends raise the option leg's value.</li>
</ul>
<p><strong>When to propose it.</strong> To an investor holding a concentrated or appreciated stock who wants protection without paying a premium and accepts capping the upside.</p>
<p><strong>How to optimise it.</strong></p>
<ul>
<li>Choose the strikes for zero cost.</li>
<li>Use the skew.</li>
<li>Lengthen the maturity.</li>
<li>Replace the put by a put spread, or the call by a call spread, to improve the cap.</li>
<li>Use a knock-in put.</li>
</ul>` },
    { q: 'Risk reversal (short OTM put, long OTM call): payoff and sensitivity to the smile?', a: String.raw`Payoff: zero between the strikes, slope +1 above the call strike, slope +1 (loss) below the put strike. It is like a leveraged long forward with a dead zone. Delta is positive. Vega is about vega(call) − vega(put). Smile: you sell the put vol, which is expensive with a negative skew, and buy the call vol, which is cheap. The position receives premium and gains if the skew flattens (put vol falls relative to call vol). It is the market's measure of skew.` },
    { q: 'Why can a CPPI be "monetised"?', a: 'If the risky asset gaps down by more than 1/gearing before rebalancing, the cushion is wiped out: exposure goes to zero, the fund sits in the safe asset and can never re-leverage. It becomes a zero-coupon.' },
    { q: 'What does the VAF do in a vol target index?', a: 'It compares the variance realised since launch with the target variance budget over the VAF horizon. If too much variance has been realised, it scales future exposure down (and up in the opposite case), so total realised variance over [t0, tM] matches the target.' },
    { q: 'Long calendar spread: which risks?', a: 'Long vega (the long-dated leg has more vega), short gamma near the strike (the short-dated leg has more gamma), long theta while spot stays near the strike. It gains if the term structure steepens and loses if spot moves away from the strike.' }
  ],
  checkpoint: [
    { q: 'Slopes 0 | +1 | −1 | 0 correspond to...', choices: ['a long butterfly', 'a short condor', 'a bull spread'], correct: 0, why: '+C(E1) + C(E3) − 2C(E2).' },
    { q: 'CPPI with maximum daily fall 25%. Gearing?', choices: ['2.5', '4', '25'], correct: 1, why: 'Gearing = 1 / PM_r = 1 / 0.25.' },
    { q: 'Vol target: realised vol doubles. The risky exposure...', choices: ['doubles', 'is halved (before cap / VAF)', 'is unchanged'], correct: 1, why: 'Exposure ∝ VolTarget / VolRealised.' },
    { q: 'A long calendar spread gains when implied vols...', choices: ['rise in parallel', 'fall in parallel', 'do not move and spot moves a lot'], correct: 0, why: 'Vega grows with maturity, so the long-dated leg wins.' }
  ]
});
