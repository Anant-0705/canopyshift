(function () {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reducedMotion) {
        document.documentElement.classList.add('js-ready');
        requestAnimationFrame(() => {
          document.documentElement.classList.add('is-loaded');
        });
      }

      // Scroll reveals
      const revealEls = document.querySelectorAll('.calc-panel, .planner-panel, .community');
      if ('IntersectionObserver' in window && !reducedMotion) {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in-view');
              io.unobserve(entry.target);
            }
          });
        }, { threshold: 0.15 });
        revealEls.forEach((el) => io.observe(el));
      } else {
        revealEls.forEach((el) => el.classList.add('in-view'));
      }

      // Interactive Weekly Carbon & Savings Calculator
      const INR_RATE = 84;
      let currency = 'USD';

      const rows = Array.from(document.querySelectorAll('.habit-row'));
      const co2El = document.getElementById('co2-total');
      const moneyEl = document.getElementById('money-total');
      const currencyBtns = document.querySelectorAll('.currency-btn');

      function formatMoney(usdAmount) {
        if (currency === 'INR') {
          return '₹' + Math.round(usdAmount * INR_RATE).toLocaleString('en-IN');
        }
        return '$' + usdAmount.toLocaleString('en-US');
      }

      function updateCalculator() {
        let totalCo2 = 0;
        let totalUsd = 0;

        rows.forEach((row) => {
          const toggle = row.querySelector('.toggle');
          const valEl = row.querySelector('.habit-val');
          const isOn = toggle.getAttribute('aria-checked') === 'true';
          const co2 = Number(row.dataset.co2);
          const usd = Number(row.dataset.usd);

          if (!row.dataset.unitDisplay) {
            valEl.textContent = formatMoney(usd);
          }

          if (isOn) {
            totalCo2 += co2;
            totalUsd += usd;
          }
        });

        co2El.textContent = totalCo2.toLocaleString('en-US');
        moneyEl.textContent = formatMoney(totalUsd);
      }

      rows.forEach((row) => {
        const toggle = row.querySelector('.toggle');
        row.addEventListener('click', (e) => {
          const nextState = toggle.getAttribute('aria-checked') !== 'true';
          toggle.setAttribute('aria-checked', String(nextState));
          updateCalculator();
        });
      });

      currencyBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          currency = btn.dataset.currency;
          currencyBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
          updateCalculator();
        });
      });

      updateCalculator();

      // Interactive AI 7-Day Eco-Swap Planner
      const swaps = [
        {
          day: 'Day 1',
          title: 'Switch to LED & Adjust AC Temp',
          badge: 'Energy & Water',
          badgeClass: 'badge-ink',
          img: 'https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/3.jpg',
          imgId: '3',
          alt: 'illustration: woman in a blue suit holding up a phone beside a glowing lightbulb hanging from an arcing green vine over a pale lime ground patterned with soft leaf shapes'
        },
        {
          day: 'Day 2',
          title: 'Bike or Transit to Campus',
          badge: 'Commute & Mobility',
          badgeClass: 'badge-black',
          img: 'https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/4.jpg',
          imgId: '4',
          alt: 'illustration: woman in a blue suit with hair in a bun looking at her phone beside a white electric scooter on a pale mint ground with soft leaf shapes'
        },
        {
          day: 'Day 3',
          title: 'Meal Plan with Reusable Container',
          badge: 'Food & Waste',
          badgeClass: 'badge-mint',
          img: 'https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/5.jpg',
          imgId: '5',
          alt: 'illustration: woman in a blue suit standing beside two stacked bright green recycling bins with dark lids over a pale ground of soft leaf shapes'
        },
        {
          day: 'Day 4',
          title: 'Cold-Water Laundry & Air Dry',
          badge: 'Energy & Water',
          badgeClass: 'badge-ink',
          img: 'https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/3.jpg',
          imgId: '3',
          alt: 'illustration: woman in a blue suit holding up a phone beside a glowing lightbulb hanging from an arcing green vine over a pale lime ground patterned with soft leaf shapes'
        },
        {
          day: 'Day 5',
          title: 'Zero-Waste Bulk Pantry Refill',
          badge: 'Food & Waste',
          badgeClass: 'badge-mint',
          img: 'https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/5.jpg',
          imgId: '5',
          alt: 'illustration: woman in a blue suit standing beside two stacked bright green recycling bins with dark lids over a pale ground of soft leaf shapes'
        },
        {
          day: 'Day 6',
          title: 'Campus Textbook & Gear Swap',
          badge: 'Campus Reuse',
          badgeClass: 'badge-black',
          img: 'https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/4.jpg',
          imgId: '4',
          alt: 'illustration: woman in a blue suit with hair in a bun looking at her phone beside a white electric scooter on a pale mint ground with soft leaf shapes'
        },
        {
          day: 'Day 7',
          title: 'Unplug Idle Chargers Overnight',
          badge: 'Energy & Water',
          badgeClass: 'badge-ink',
          img: 'https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/3.jpg',
          imgId: '3',
          alt: 'illustration: woman in a blue suit holding up a phone beside a glowing lightbulb hanging from an arcing green vine over a pale lime ground patterned with soft leaf shapes'
        }
      ];

      let startIndex = 0;
      const plannerGrid = document.getElementById('planner-grid');
      const plannerNext = document.getElementById('planner-next');
      const plannerRange = document.getElementById('planner-range');

      function renderPlanner() {
        const cards = plannerGrid.querySelectorAll('.planner-card');
        cards.forEach((card, i) => {
          const item = swaps[(startIndex + i) % swaps.length];
          const img = card.querySelector('img');
          img.src = item.img;
          img.alt = item.alt;
          img.setAttribute('data-img', item.imgId);
          card.querySelector('.day-label').textContent = item.day;
          card.querySelector('.day-title').textContent = item.title;
          const badge = card.querySelector('.badge');
          badge.textContent = item.badge;
          badge.className = 'badge ' + item.badgeClass;
        });

        const d1 = (startIndex % swaps.length) + 1;
        const d3 = ((startIndex + 2) % swaps.length) + 1;
        plannerRange.textContent = 'Days ' + d1 + '–' + d3 + ' of 7 · Zero-cost swaps';
      }

      plannerNext.addEventListener('click', () => {
        plannerGrid.classList.add('is-fading');
        setTimeout(() => {
          startIndex = (startIndex + 1) % swaps.length;
          renderPlanner();
          plannerGrid.classList.remove('is-fading');
        }, 160);
      });

      // Subtle scroll parallax on campus canopy photo
      const campusBand = document.getElementById('campus');
      const campusBg = document.getElementById('campus-bg');
      if (!reducedMotion && campusBand && campusBg) {
        let ticking = false;
        window.addEventListener('scroll', () => {
          if (!ticking) {
            requestAnimationFrame(() => {
              const rect = campusBand.getBoundingClientRect();
              const vh = window.innerHeight;
              if (rect.bottom > 0 && rect.top < vh) {
                const progress = (vh - rect.top) / (vh + rect.height);
                const offset = (progress - 0.5) * 48;
                campusBg.style.transform = 'translateY(' + offset.toFixed(1) + 'px)';
              }
              ticking = false;
            });
            ticking = true;
          }
        }, { passive: true });
      }
    })();

// Live CanopyShift API Wiring (Gemini 7-Day Planner + Campus Ledger)
(function wireCanopyApis() {
  const aiBtn = document.getElementById('ai-plan-btn');
  const plannerGrid = document.getElementById('planner-grid');
  const plannerRange = document.getElementById('planner-range');
  const ledgerBtn = document.getElementById('log-ledger-btn');
  const ledgerStatus = document.getElementById('ledger-status');
  const campusCount = document.getElementById('campus-count');

  const BADGE_CLASS = {
    'Energy & Water': 'badge-ink',
    'Commute & Mobility': 'badge-black',
    'Food & Waste': 'badge-mint',
    'Campus Reuse': 'badge-black',
  };
  const BADGE_IMG = {
    'Energy & Water': 'https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/3.jpg',
    'Commute & Mobility': 'https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/4.jpg',
    'Food & Waste': 'https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/5.jpg',
    'Campus Reuse': 'https://images.tryjuice.ai/assets/gen_qFVDiyCCq2ARLOYI-3q2fnIp/4.jpg',
  };

  if (aiBtn && plannerGrid) {
    aiBtn.addEventListener('click', async () => {
      const origText = aiBtn.textContent;
      aiBtn.disabled = true;
      aiBtn.textContent = 'Generating plan...';
      try {
        const activeHabits = Array.from(document.querySelectorAll('.habit-row')).filter((r) => {
          const t = r.querySelector('.toggle');
          return t && t.getAttribute('aria-checked') === 'true';
        }).map((r) => r.querySelector('.habit-name')?.textContent?.trim() || '');

        const activeCurrBtn = document.querySelector('.currency-btn[aria-pressed="true"]');
        const currency = activeCurrBtn ? activeCurrBtn.getAttribute('data-currency') || 'USD' : 'USD';

        const res = await fetch('/api/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ activeHabits, currency }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not generate plan');

        const days = data.plan.days;
        const cards = plannerGrid.querySelectorAll('.planner-card');
        cards.forEach((card, i) => {
          const item = days[i];
          if (!item) return;
          const img = card.querySelector('img');
          if (img) img.src = BADGE_IMG[item.badge] || BADGE_IMG['Energy & Water'];
          const dl = card.querySelector('.day-label');
          if (dl) dl.textContent = item.day + ' · ' + item.estimatedCo2KgPerYear + ' kg/yr';
          const dt = card.querySelector('.day-title');
          if (dt) dt.textContent = item.title;
          const b = card.querySelector('.badge');
          if (b) {
            b.textContent = item.badge;
            b.className = 'badge ' + (BADGE_CLASS[item.badge] || 'badge-ink');
          }
        });
        if (plannerRange) {
          plannerRange.textContent = 'AI Plan Ready · ' + data.plan.headline;
        }
      } catch (e) {
        if (plannerRange) plannerRange.textContent = 'AI Planner: ' + (e.message || 'Retry shortly');
      } finally {
        aiBtn.disabled = false;
        aiBtn.textContent = origText;
      }
    });
  }

  if (ledgerBtn && campusCount) {
    ledgerBtn.addEventListener('click', async () => {
      ledgerBtn.disabled = true;
      try {
        const activeRows = Array.from(document.querySelectorAll('.habit-row')).filter((r) => {
          const t = r.querySelector('.toggle');
          return t && t.getAttribute('aria-checked') === 'true';
        });
        const habitLabels = activeRows.map((r) => r.querySelector('.habit-name')?.textContent?.trim() || 'Habit');
        const co2Text = document.getElementById('co2-total')?.textContent || '250';
        const annualCo2Kg = Math.max(10, parseInt(co2Text.replace(/[^0-9]/g, ''), 10) || 250);

        const res = await fetch('/api/ledger', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentCampus: 'KIET Campus',
            habitLabels: habitLabels.length ? habitLabels : ['LED/AC temperature shift'],
            annualCo2Kg,
          }),
        });
        const data = await res.json();
        if (res.ok && data.snapshot) {
          campusCount.textContent = Number(data.snapshot.totalCo2Kg).toLocaleString('en-US');
          if (ledgerStatus) ledgerStatus.textContent = 'Logged +' + annualCo2Kg + ' kg-CO2e/yr to Campus Ledger';
        }
      } catch {
        if (ledgerStatus) ledgerStatus.textContent = 'Saved locally';
      } finally {
        ledgerBtn.disabled = false;
      }
    });
  }
})();
