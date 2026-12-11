// ============================================
// PAYOFF PLOTS - Formula-based payoff diagrams
// ============================================

let productChart = null;

function initProductChart(product) {
  const section = document.getElementById('productPayoffSection');
  const canvas = document.getElementById('productPayoffChart');
  if (!section || !canvas) return;

  const payoffConfig = getPayoffConfig(product);
  if (!payoffConfig && window.ProductSim && ProductSim.has(product.id)) {
    // Path-dependent note: no single payoff curve; the simulation below draws it instead.
    section.remove();
    return;
  }
  if (!payoffConfig) {
    section.innerHTML = `
      <h2>Payoff Plot</h2>
      <p class="text-muted text-center">Payoff plot not available for this structure.</p>
    `;
    return;
  }

  const plotData = generatePayoffCurve(payoffConfig);

  if (productChart) {
    productChart.destroy();
  }

  // Build datasets - autocalls get multiple lines for different call dates
  const datasets = [
    // Zero line for reference
    {
      label: 'Break-even',
      data: [{ x: plotData.xMin, y: 0 }, { x: plotData.xMax, y: 0 }],
      borderColor: 'rgba(128, 128, 128, 0.3)',
      borderWidth: 1,
      borderDash: [5, 5],
      pointRadius: 0,
      fill: false
    }
  ];

  if (plotData.autocallCurves) {
    // Multiple curves for different autocall dates
    const colors = ['#00784a', '#c98a00', '#c91f28', '#1c5fae'];
    plotData.autocallCurves.forEach((curve, i) => {
      datasets.push({
        label: curve.label,
        data: curve.points,
        borderColor: colors[i % colors.length],
        backgroundColor: i === plotData.autocallCurves.length - 1
          ? 'rgba(28,95,174, 0.1)'
          : 'transparent',
        borderWidth: i === plotData.autocallCurves.length - 1 ? 3 : 2,
        pointRadius: 0,
        fill: i === plotData.autocallCurves.length - 1,
        tension: 0,
        borderDash: i === plotData.autocallCurves.length - 1 ? [] : [5, 5]
      });
    });
  } else {
    // Single payoff curve
    datasets.push({
      label: 'Payoff at Maturity',
      data: plotData.points,
      borderColor: '#1c5fae',
      backgroundColor: 'rgba(28,95,174, 0.1)',
      borderWidth: 3,
      pointRadius: 0,
      fill: true,
      tension: 0
    });
  }

  const ctx = canvas.getContext('2d');
  productChart = new Chart(ctx, {
    type: 'line',
    data: { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        intersect: false,
        mode: 'index'
      },
      plugins: {
        legend: { display: true, position: 'top' },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              if (ctx.dataset.label === 'Break-even') return null;
              return `Return: ${ctx.parsed.y.toFixed(1)}%`;
            },
            title: (items) => `Underlying: ${items[0].parsed.x}%`
          }
        }
      },
      scales: {
        x: {
          type: 'linear',
          title: { display: true, text: 'Underlying Performance at Maturity (%)' },
          grid: { color: 'rgba(128, 128, 128, 0.1)' }
        },
        y: {
          title: { display: true, text: 'Product Return (%)' },
          grid: { color: 'rgba(128, 128, 128, 0.1)' }
        }
      }
    }
  });
}

// ============================================
// PAYOFF CONFIGURATIONS BY PRODUCT TYPE
// ============================================

function getPayoffConfig(product) {
  const family = product.payoff_family;
  const id = product.id;

  // Products without payoff charts (too complex or path-dependent)
  const noChartProducts = [
    'tarn-slope',
    'cln',
    'leveraged-cln',
    'autocall_magnet',
    'enhanced_autocall_guaranteed',
    'darwin',
    'phoenix_combo',
    'athena-daily',
    'daily-accrual'
  ];
  if (noChartProducts.includes(id)) {
    return null;
  }

  // Extract common parameters from key_terms
  const barrier = extractBarrierFromTerms(product.key_terms) || 60;
  const coupon = extractCouponFromTerms(product.key_terms) || 8;

  // Special case: ZC Digit Callable - bearish digit with capital protection
  if (id === 'zero_coupon_callable_rates') {
    return {
      type: 'bearish_digit_protected',
      coupon: coupon,
      barrier: 0 // Coupon paid if rates <= initial (0%)
    };
  }

  switch (family) {
    case 'autocall':
      // Extract maturity years if available
      const maturityYears = extractMaturityYears(product.key_terms) || 3;
      return {
        type: 'autocall',
        capitalBarrier: barrier,
        coupon: coupon,
        capitalProtected: product.capital_protected,
        maturityYears: maturityYears
      };

    case 'orion':
      return {
        type: 'orion',
        barrier: 70,
        rebate: 6.5
      };

    case 'participation':
      return {
        type: 'participation',
        floor: barrier,
        gearing: 1.5,
        cap: 150
      };

    case 'bonus':
      return {
        type: 'bonus',
        barrier: barrier,
        bonusLevel: 110, // +10% bonus
        cap: 130,        // +30% cap
        airbag: id.includes('airbag')
      };

    case 'accrual':
      return {
        type: 'accrual',
        barrier: 70,
        maxCoupon: coupon,
        capitalBarrier: barrier
      };

    case 'tarn':
    case 'callable':
      return {
        type: 'capital_protected',
        floor: 0,
        participation: 1
      };

    case 'reverse-convertible':
      // Short vanilla put at 100%: below the strike the investor takes the fall
      return {
        type: 'reverse_convertible',
        coupon: coupon,
        strike: 100
      };

    case 'credit-linked':
      return {
        type: 'cln',
        coupon: coupon,
        recovery: 40,
        leveraged: id.includes('leveraged')
      };

    case 'rates-exotic':
      // Bearish autocall - triggers when rates FALL
      const ratesMaturity = extractMaturityYears(product.key_terms) || 5;
      return {
        type: 'bearish_autocall',
        capitalBarrier: barrier,
        coupon: coupon,
        maturityYears: ratesMaturity
      };

    default:
      // Fallback based on capital protection
      if (product.capital_protected) {
        return {
          type: 'capital_protected',
          floor: 0,
          participation: 1
        };
      }
      return {
        type: 'autocall',
        capitalBarrier: 60,
        coupon: 8,
        capitalProtected: false
      };
  }
}

// ============================================
// PAYOFF FUNCTIONS
// ============================================

function generatePayoffCurve(config) {
  const xMin = -60;
  const xMax = 60;
  const step = 1;

  // For autocalls, generate multiple curves for different call dates
  if (config.type === 'autocall' && !config.capitalProtected) {
    const autocallCurves = [];
    const years = Math.min(config.maturityYears || 3, 4);

    // Early autocall scenarios (Y1, Y2, etc.) - only where underlying >= 0%
    for (let year = 1; year < years; year++) {
      const points = [];
      const accumulatedCoupon = config.coupon * year;
      // Show flat line from 0% to xMax
      points.push({ x: 0, y: accumulatedCoupon });
      points.push({ x: xMax, y: accumulatedCoupon });
      autocallCurves.push({
        label: `Autocall Y${year} (+${accumulatedCoupon.toFixed(0)}%)`,
        points
      });
    }

    // Maturity payoff - full curve
    const maturityPoints = [];
    for (let x = xMin; x <= xMax; x += step) {
      const y = payoffAutocallAtYear(x, config, years, years);
      maturityPoints.push({ x, y });
    }
    autocallCurves.push({
      label: `Maturity Y${years}`,
      points: maturityPoints
    });

    return { autocallCurves, xMin, xMax };
  }

  // For bearish autocalls (rates) - autocall when underlying FALLS
  if (config.type === 'bearish_autocall') {
    const autocallCurves = [];
    const years = Math.min(config.maturityYears || 5, 5);

    // Early autocall scenarios - only where underlying <= 0% (rates fell)
    for (let year = 1; year < years; year++) {
      const points = [];
      const accumulatedCoupon = config.coupon * year;
      // Show flat line from xMin to 0%
      points.push({ x: xMin, y: accumulatedCoupon });
      points.push({ x: 0, y: accumulatedCoupon });
      autocallCurves.push({
        label: `Autocall Y${year} (+${accumulatedCoupon.toFixed(0)}%)`,
        points
      });
    }

    // Maturity payoff - full curve
    const maturityPoints = [];
    for (let x = xMin; x <= xMax; x += step) {
      const y = payoffBearishAutocallAtYear(x, config, years, years);
      maturityPoints.push({ x, y });
    }
    autocallCurves.push({
      label: `Maturity Y${years}`,
      points: maturityPoints
    });

    return { autocallCurves, xMin, xMax };
  }

  // Standard single curve
  const points = [];
  for (let x = xMin; x <= xMax; x += step) {
    const y = calculatePayoff(x, config);
    points.push({ x, y });
  }

  return { points, xMin, xMax };
}

function calculatePayoff(underlying, config) {
  switch (config.type) {
    case 'autocall':
      return payoffAutocall(underlying, config);
    case 'bearish_autocall':
      return payoffBearishAutocallAtYear(underlying, config, config.maturityYears, config.maturityYears);
    case 'bearish_digit_protected':
      return payoffBearishDigitProtected(underlying, config);
    case 'orion':
      return payoffOrion(underlying, config);
    case 'participation':
      return payoffParticipation(underlying, config);
    case 'bonus':
      return payoffBonus(underlying, config);
    case 'accrual':
      return payoffAccrual(underlying, config);
    case 'capital_protected':
      return payoffCapitalProtected(underlying, config);
    case 'cln':
      return payoffCLN(underlying, config);
    case 'reverse_convertible':
      return payoffReverseConvertible(underlying, config);
    case 'rates':
      return payoffRates(underlying, config);
    default:
      return underlying; // Linear fallback
  }
}

// Autocall / Phoenix payoff at maturity
function payoffAutocall(underlying, config) {
  const years = config.maturityYears || 3;
  return payoffAutocallAtYear(underlying, config, years, years);
}

// Autocall payoff at a specific year (scenario-based)
function payoffAutocallAtYear(underlying, config, year, totalYears) {
  const { capitalBarrier, coupon, capitalProtected } = config;
  const barrierLevel = capitalBarrier - 100; // e.g., 60% barrier = -40%
  const accumulatedCoupon = coupon * year;

  if (capitalProtected) {
    return underlying >= 0 ? accumulatedCoupon : 0;
  }

  // Early autocall years: show flat line at accumulated coupon (if called)
  if (year < totalYears) {
    // Show what you'd get IF autocalled at this year (underlying >= 0)
    return accumulatedCoupon;
  }

  // At maturity: full payoff structure
  if (underlying >= 0) {
    return accumulatedCoupon;
  } else if (underlying >= barrierLevel) {
    // Between barrier and initial: capital returned
    return 0;
  } else {
    // Below barrier: loss
    return underlying;
  }
}

// Bearish Autocall payoff (rates) - autocall when underlying FALLS
function payoffBearishAutocallAtYear(underlying, config, year, totalYears) {
  const { capitalBarrier, coupon } = config;
  const barrierLevel = 100 - capitalBarrier; // e.g., 60% barrier = +40% (loss if rates rise too much)
  const accumulatedCoupon = coupon * year;

  // Early autocall years: show flat line at accumulated coupon (if called)
  if (year < totalYears) {
    return accumulatedCoupon;
  }

  // At maturity: full payoff structure (inverted vs regular autocall)
  if (underlying <= 0) {
    // Rates fell or stable: autocall triggered, get coupon
    return accumulatedCoupon;
  } else if (underlying <= barrierLevel) {
    // Rates rose moderately: capital returned
    return 0;
  } else {
    // Rates rose significantly: loss proportional to rate increase
    return -underlying * 0.5; // Partial loss exposure
  }
}

// Bearish Digit with Capital Protection (ZC Digit Callable)
// Pays coupon if rates fell/stable, capital always protected
function payoffBearishDigitProtected(underlying, config) {
  const { coupon, barrier } = config;

  // Capital is always protected (floor at 0%)
  // Coupon paid if underlying <= barrier (rates fell or stable)
  if (underlying <= barrier) {
    return coupon; // Capital + coupon
  } else {
    return 0; // Capital only (no coupon)
  }
}

// Orion (absolute performance with barrier)
function payoffOrion(underlying, config) {
  const { barrier, rebate } = config;
  const lowerBarrier = barrier - 100; // e.g., 70% = -30%
  const upperBarrier = 100 - barrier; // e.g., 130% = +30%

  // If barrier breached (moved more than barrier distance), get rebate
  if (underlying <= lowerBarrier || underlying >= upperBarrier) {
    return rebate;
  }
  // Otherwise, get absolute performance
  return Math.abs(underlying);
}

// Participation / Outperformer
function payoffParticipation(underlying, config) {
  const { floor, gearing, cap } = config;
  const floorLevel = floor - 100;

  if (underlying < floorLevel) {
    // Below floor: linear loss
    return underlying;
  } else if (underlying <= 0) {
    // Between floor and initial: capital protected
    return 0;
  } else {
    // Above initial: leveraged participation, capped
    const leveragedReturn = underlying * gearing;
    const capReturn = cap - 100;
    return Math.min(leveragedReturn, capReturn);
  }
}

// Bonus Certificate (with optional airbag and cap)
function payoffBonus(underlying, config) {
  const { barrier, bonusLevel, cap, airbag } = config;
  const barrierLevel = barrier - 100; // e.g., 65% barrier = -35%
  const bonus = bonusLevel - 100;     // e.g., 110% = +10%
  const capLevel = cap ? cap - 100 : null; // e.g., 130% = +30%

  if (underlying < barrierLevel) {
    // Barrier breached
    if (airbag) {
      // Airbag: loss calculated from barrier level, not 100%
      // If barrier=65% and underlying=50%, loss = (65-50)/65 = 23% instead of 50%
      const finalLevel = 100 + underlying; // Convert perf to level (e.g., -50% -> 50%)
      const loss = ((barrier - finalLevel) / barrier) * 100;
      return -loss;
    } else {
      // Standard bonus: linear loss with underlying
      return underlying;
    }
  } else if (underlying <= bonus) {
    // Above barrier but below bonus: get bonus
    return bonus;
  } else {
    // Above bonus level: get underlying performance (capped if applicable)
    if (capLevel !== null) {
      return Math.min(underlying, capLevel);
    }
    return underlying;
  }
}

// Daily Accrual
function payoffAccrual(underlying, config) {
  const { barrier, maxCoupon, capitalBarrier } = config;
  const barrierLevel = barrier - 100;
  const capitalBarrierLevel = capitalBarrier - 100;

  // Simplified: assume coupon proportional to how much above barrier
  let couponEarned = 0;
  if (underlying >= barrierLevel) {
    couponEarned = maxCoupon;
  } else if (underlying >= capitalBarrierLevel) {
    // Partial coupon
    couponEarned = maxCoupon * 0.5;
  }

  // Capital
  if (underlying >= capitalBarrierLevel) {
    return couponEarned;
  } else {
    return underlying + couponEarned;
  }
}

// Capital Protected
function payoffCapitalProtected(underlying, config) {
  const { floor, participation } = config;

  if (underlying <= 0) {
    return floor; // Protected floor (usually 0)
  }
  return floor + underlying * participation;
}

// Credit Linked Note
// Coupon always paid; capital follows the underlying below the strike (short put)
function payoffReverseConvertible(underlying, config) {
  const { coupon, strike } = config;
  const finalLevel = 100 + underlying;
  return coupon - Math.max(strike - finalLevel, 0);
}

function payoffCLN(underlying, config) {
  const { coupon, recovery, leveraged } = config;

  // For CLN, x-axis represents credit spread move or default scenario
  // Simplified: negative = credit deterioration
  if (underlying >= -20) {
    // No credit event
    return coupon * 3; // Assume 3 years of coupons
  } else if (underlying >= -50) {
    // Spread widening but no default
    return coupon * 3 + (underlying + 20) * 0.5; // Some MTM loss
  } else {
    // Credit event / default
    if (leveraged) {
      return -100; // Total loss for leveraged
    }
    return recovery - 100; // Return recovery rate minus principal
  }
}

// Rates exotic (bearish autocall)
function payoffRates(underlying, config) {
  const { capitalBarrier, coupon } = config;
  const barrierLevel = capitalBarrier - 100;

  // For rates: negative underlying = rates fell (good for bearish)
  if (underlying <= 0) {
    return coupon;
  } else if (underlying <= -barrierLevel) {
    return 0;
  } else {
    return -underlying * 0.5; // Loss if rates rise significantly
  }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function extractBarrierFromTerms(keyTerms) {
  if (!keyTerms) return null;

  // Look for barrier-related keys
  const barrierKeys = ['barrier', 'protection_barrier', 'capital_barrier', 'knock_in'];
  for (const key of barrierKeys) {
    if (keyTerms[key]) {
      const match = keyTerms[key].match(/(\d+)%?/);
      if (match) return parseInt(match[1]);
    }
  }
  return null;
}

function extractCouponFromTerms(keyTerms) {
  if (!keyTerms) return null;

  if (keyTerms.coupon) {
    const match = keyTerms.coupon.match(/(\d+(?:\.\d+)?)/);
    if (match) return parseFloat(match[1]);
  }
  return null;
}

function extractMaturityYears(keyTerms) {
  if (!keyTerms) return null;

  if (keyTerms.maturity) {
    // Look for patterns like "2 years", "3Y", "2 to 6 years"
    const match = keyTerms.maturity.match(/(\d+)\s*(?:years?|Y)/i);
    if (match) return parseInt(match[1]);
    // Also check for "X months to Y years" - take the max
    const rangeMatch = keyTerms.maturity.match(/to\s*(\d+)\s*years?/i);
    if (rangeMatch) return parseInt(rangeMatch[1]);
  }
  return null;
}
