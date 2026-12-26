/* Reveal Observer, Counters, Card Effects, Services ARIA Tabs, Showcase Carousel & Modal, Particles */
export function initInteractions() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Reveal & Counters */
  function fmt(v, d) {
    return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function animateCount(el) {
    const to = parseFloat(el.dataset.count);
    const dec = Number(el.dataset.dec) || 0;
    const pre = el.dataset.pre || '';
    const suf = el.dataset.suf || '';
    if (reducedMotion) {
      el.textContent = pre + fmt(to, dec) + suf;
      return;
    }
    const t0 = performance.now();
    const dur = 1600;
    function frame(t) {
      const p = Math.min(1, (t - t0) / dur);
      const easeOut = 1 - Math.pow(1 - p, 4);
      el.textContent = pre + fmt(to * easeOut, dec) + suf;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target;
        target.classList.add('in');
        target.querySelectorAll('[data-count]').forEach(animateCount);
        revealObserver.unobserve(target);
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('.rv, .steps').forEach((el) => revealObserver.observe(el));

  /* 2. Card Smoke & Electric Border (mouse-only) */
  document.querySelectorAll('.card').forEach((card) => {
    if (!card.querySelector('.sm')) {
      const smoke = document.createElement('span');
      smoke.className = 'sm';
      smoke.setAttribute('aria-hidden', 'true');
      smoke.innerHTML = '<i></i><i></i><i></i>';
      card.appendChild(smoke);
    }
    const edge = document.createElement('span');
    edge.className = 'el';
    edge.setAttribute('aria-hidden', 'true');
    card.appendChild(edge);
  });

  let hoveredCard = null;
  let lastScroll = 0;
  let lx = 0;
  let ly = 0;

  function setHover(card) {
    if (hoveredCard === card) return;
    if (hoveredCard) hoveredCard.classList.remove('hv');
    hoveredCard = card;
    if (card) card.classList.add('hv');
  }

  window.addEventListener('scroll', () => {
    lastScroll = performance.now();
    setHover(null);
  }, { passive: true });

  document.addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'mouse') return;
    const moved = Math.abs(ev.clientX - lx) + Math.abs(ev.clientY - ly) > 4;
    lx = ev.clientX;
    ly = ev.clientY;
    if (!moved && performance.now() - lastScroll < 700) return;
    const card = ev.target.closest ? ev.target.closest('.card') : null;
    setHover(card);
    if (card) {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${((ev.clientX - r.left) / r.width) * 100}%`);
      card.style.setProperty('--my', `${((ev.clientY - r.top) / r.height) * 100}%`);
    }
    const glowTarget = ev.target.closest ? ev.target.closest('.btn, .fl-step') : null;
    if (glowTarget) {
      const gr = glowTarget.getBoundingClientRect();
      glowTarget.style.setProperty('--mx', `${((ev.clientX - gr.left) / gr.width) * 100}%`);
      glowTarget.style.setProperty('--my', `${((ev.clientY - gr.top) / gr.height) * 100}%`);
    }
  });

  document.documentElement.addEventListener('mouseleave', () => setHover(null));

  /* 2a. Hero Dynamic Typewriter */
  const typerEl = document.getElementById('heroTyper');
  if (typerEl) {
    const phrases = {
      en: [
        'Offer & Menu Landing Pages → Clear WhatsApp Order Requests',
        'Complete Brand Websites + Easy Client Control Panel',
        'Custom Cashier & ERP Systems Built Around Your Team'
      ],
      ar: [
        'صفحة عروض ومنيو ← اختيارات واضحة ورسالة واتساب منظمة',
        'موقع متكامل أو متجر + لوحة تحكم تعدّل منها بنفسك',
        'سيستم كاشير ومخازن (ERP) تفصيل على مقاس شغلك'
      ]
    };
    let pIdx = 0;
    let cIdx = 0;
    let deleting = false;

    function tickTyper() {
      const lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
      const list = phrases[lang];
      const current = list[pIdx % list.length];
      if (reducedMotion) {
        typerEl.textContent = current;
        return;
      }
      if (!deleting) {
        cIdx++;
        typerEl.textContent = current.slice(0, cIdx);
        if (cIdx >= current.length) {
          deleting = true;
          setTimeout(tickTyper, 1800);
          return;
        }
        setTimeout(tickTyper, 34);
      } else {
        cIdx--;
        typerEl.textContent = current.slice(0, Math.max(0, cIdx));
        if (cIdx <= 0) {
          deleting = false;
          pIdx = (pIdx + 1) % list.length;
          setTimeout(tickTyper, 350);
          return;
        }
        setTimeout(tickTyper, 20);
      }
    }
    tickTyper();
    document.querySelectorAll('[data-lang-btn]').forEach((b) => {
      b.addEventListener('click', () => {
        cIdx = 0;
        deleting = false;
        if (reducedMotion) tickTyper();
      });
    });
  }

  /* 2b. Interactive Problem -> Solution Explorer */
  const PROB_DATA = {
    en: {
      lp: [
        'A customer may open your ad and still struggle to find menu details, prices, or available extras.',
        'Price and menu questions can repeat in DMs, while staff reply manually to each one.',
        'A mobile menu page can show item choices, prices, and an organized WhatsApp order summary.',
        'Customers can review their selected items and details before preparing a message.',
        'Can a new customer find the meal options and price, then prepare a clear order without asking in DMs?',
        'Restaurants & Cafes'
      ],
      web: [
        'Your services, offers, and contact details may be scattered across social posts and messages.',
        'Customers can have trouble finding the right service or knowing how to request a quote.',
        'A bilingual business website can bring your agreed information together. An admin dashboard is scoped separately.',
        'The approved site scope can give customers one clear place to learn about your business and get in touch.',
        'Can a new customer understand your services and find one clear way to request a quote?',
        'Business Websites'
      ],
      erp: [
        'Sales, stock, or invoices may be tracked in notebooks and separate spreadsheets.',
        'Entering the same information in different places can make daily work harder to review.',
        'A custom POS or business system can be scoped after reviewing your actual workflow.',
        'The agreed workflow and system scope can be reviewed before implementation begins.',
        'Can you review the information your team needs for daily operations in one agreed workflow?',
        'Business Operations'
      ]
    },
    ar: {
      lp: [
        'قد يفتح الزبون إعلانك، ثم يصعب عليه معرفة تفاصيل المنيو أو الأسعار أو الإضافات المتاحة.',
        'قد تتكرر أسئلة الأسعار والمنيو في الخاص، ويضطر الفريق للرد يدويًا كل مرة.',
        'صفحة منيو للموبايل تعرض الأصناف والاختيارات والأسعار، وتجهز ملخصًا منظمًا لواتساب.',
        'يستطيع العميل مراجعة الأصناف والتفاصيل التي اختارها قبل تجهيز الرسالة.',
        'هل يستطيع عميل جديد معرفة الوجبات وأسعارها وتجهيز طلب واضح دون السؤال في الخاص؟',
        'مطاعم وكافيهات'
      ],
      web: [
        'قد تكون خدماتك وعروضك ووسائل التواصل موزعة بين منشورات ورسائل مختلفة.',
        'قد يصعب على العميل العثور على الخدمة المناسبة أو معرفة طريقة طلب عرض سعر.',
        'يجمع موقع ثنائي اللغة المعلومات المتفق عليها. وتُحدد لوحة الإدارة بنطاق منفصل عند الحاجة.',
        'يوفر نطاق الموقع المعتمد مكانًا واضحًا للتعرف على نشاطك والتواصل معه.',
        'هل يستطيع عميل جديد فهم خدماتك ومعرفة طريقة واضحة لطلب عرض سعر؟',
        'مواقع الأنشطة التجارية'
      ],
      erp: [
        'قد تُسجل المبيعات أو المخزون أو الفواتير في دفاتر وجداول متفرقة.',
        'إدخال البيانات في أكثر من مكان قد يجعل مراجعة العمل اليومي أصعب.',
        'يمكن تحديد نطاق نظام POS أو نظام أعمال مخصص بعد فهم طريقة عمل فريقك.',
        'تراجع سير العمل والنطاق المتفق عليه قبل بدء التنفيذ.',
        'هل تستطيع مراجعة المعلومات التي يحتاجها فريقك للعمل اليومي ضمن سير عمل واضح؟',
        'تشغيل الأعمال'
      ]
    }
  };

  let activeProb = 'lp';
  const probBtns = Array.from(document.querySelectorAll('.prob-chip'));
  function renderProb() {
    const lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
    const vals = PROB_DATA[lang][activeProb];
    if (!vals) return;
    const ids = ['pfProb', 'pfLoss', 'pfSol', 'pfWin'];
    ids.forEach((id, i) => {
      const el = document.getElementById(id);
      if (el) el.textContent = vals[i];
    });
    const question = document.getElementById('challengeQuestion');
    const category = document.querySelector('.challenge-kicker');
    if (question) question.textContent = vals[4];
    if (category) category.textContent = vals[5];
    resetChallenge();
  }

  const challengePrompt = document.getElementById('challengePrompt');
  const challengeResult = document.getElementById('challengeResult');
  const challengeResultTitle = document.getElementById('challengeResultTitle');
  const challengeResultText = document.getElementById('challengeResultText');
  function resetChallenge() {
    if (!challengePrompt || !challengeResult) return;
    challengePrompt.hidden = false;
    challengeResult.hidden = true;
  }
  function showChallengeResult(accepted) {
    if (!challengePrompt || !challengeResult) return;
    const ar = document.documentElement.lang === 'ar';
    challengePrompt.hidden = true;
    challengeResult.hidden = false;
    challengeResultTitle.textContent = accepted
      ? (ar ? 'حلو، نبدأ من احتياجك.' : 'Great. Let’s start with your needs.')
      : (ar ? 'ولا يهمك، تقدر ترجع وقت ما تحب.' : 'No problem. You can come back any time.');
    challengeResultText.textContent = accepted
      ? (ar ? 'ناقش المشكلة التي اخترتها مع SMH، وحددوا الخطوة المناسبة لنشاطك.' : 'Discuss the selected challenge with SMH and agree on a next step for your business.')
      : (ar ? 'تقدر تتصفح الحلول والأمثلة الآن، أو ترجع للسؤال لاحقًا.' : 'Browse the solutions and examples, or return to the question later.');
    document.getElementById('challengeContact').hidden = !accepted;
  }
  document.getElementById('challengeAccept')?.addEventListener('click', () => showChallengeResult(true));
  document.getElementById('challengeSkip')?.addEventListener('click', () => showChallengeResult(false));
  document.getElementById('challengeRestart')?.addEventListener('click', resetChallenge);
  probBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeProb = btn.dataset.prob;
      probBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderProb();
    });
  });
  document.querySelectorAll('[data-lang-btn]').forEach((b) => {
    b.addEventListener('click', () => setTimeout(renderProb, 0));
  });
  renderProb();

  /* 2c. Portfolio Category Filter */
  const filterBtns = Array.from(document.querySelectorAll('.wf-btn'));
  const portfolioCards = Array.from(document.querySelectorAll('.pcard[data-cat]'));
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      portfolioCards.forEach((card) => {
        card.hidden = cat !== 'all' && card.dataset.cat !== cat;
      });
    });
  });

  /* 3. Services Tabs (Click + Keyboard Arrows) */
  const tabs = Array.from(document.querySelectorAll('.sv[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('.det[role="tabpanel"]'));

  function activateTab(tab) {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
    });
    panels.forEach((p) => {
      p.hidden = p.id !== `d-${tab.dataset.t}`;
    });
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const rtl = document.documentElement.dir === 'rtl';
      const dir = (e.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1);
      const next = tabs[(idx + dir + tabs.length) % tabs.length];
      activateTab(next);
      next.focus();
    });
  });

  /* 4. Showcase Carousel & Modal */
  const car = document.getElementById('car');
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');

  function moveCarousel(dir) {
    if (!car || !car.firstElementChild) return;
    const rtl = document.documentElement.dir === 'rtl';
    car.scrollBy({
      left: dir * (rtl ? -1 : 1) * car.firstElementChild.offsetWidth,
      behavior: 'smooth'
    });
  }

  if (nextBtn) nextBtn.addEventListener('click', () => moveCarousel(1));
  if (prevBtn) prevBtn.addEventListener('click', () => moveCarousel(-1));
  if (car) {
    car.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') moveCarousel(1);
      if (e.key === 'ArrowLeft') moveCarousel(-1);
    });
  }

  document.querySelectorAll('figure[data-vid]').forEach((fig) => {
    const vid = fig.querySelector('video');
    fig.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || !vid) return;
      fig.classList.add('pl');
      const p = vid.play();
      if (p) p.catch(() => {});
    });
    fig.addEventListener('pointerleave', () => {
      fig.classList.remove('pl');
      if (vid) vid.pause();
    });
    fig.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openVideo(fig.dataset.vid);
      }
    });
  });

  const modal = document.getElementById('md');
  const modalVid = document.getElementById('mv');
  const modalClose = document.getElementById('mc');
  let lastFocused = null;

  function openVideo(src) {
    if (!modal || !modalVid) return;
    lastFocused = document.activeElement;
    modalVid.src = src;
    modal.classList.add('on');
    const p = modalVid.play();
    if (p) p.catch(() => {});
    if (modalClose) modalClose.focus();
  }

  function closeVideo() {
    if (!modal || !modalVid) return;
    modal.classList.remove('on');
    modalVid.pause();
    modalVid.removeAttribute('src');
    modalVid.load();
    if (lastFocused) lastFocused.focus();
  }

  document.querySelectorAll('[data-vid]').forEach((el) => {
    el.addEventListener('click', () => openVideo(el.dataset.vid));
  });
  if (modalClose) modalClose.addEventListener('click', closeVideo);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeVideo();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('on')) closeVideo();
  });

  /* 5. Interactive Hero Mini-Menu & Live WhatsApp Order Preview */
  const heroMenuList = document.getElementById('heroMenuList');
  if (heroMenuList) {
    const heroQty = { burger: 1, latte: 0, fries: 0 };
    const heroData = {
      ar: {
        cur: 'ج.م',
        lbl: 'ملخص الاختيار',
        empty: 'اضغط «+» على أي صنف بالأعلى لترى كيف تصل رسالة الطلب منظمة.',
        items: [
          { id: 'burger', name: 'وجبة برجر كرانشي', price: 145 },
          { id: 'latte', name: 'سبانش لاتيه بارد', price: 65 },
          { id: 'fries', name: 'بطاطس شيدر وسط', price: 45 }
        ]
      },
      en: {
        cur: 'EGP',
        lbl: 'Order Summary',
        empty: 'Tap + on any item above to preview an organized WhatsApp message.',
        items: [
          { id: 'burger', name: 'Crunchy Burger Meal', price: 145 },
          { id: 'latte', name: 'Iced Spanish Latte', price: 65 },
          { id: 'fries', name: 'Medium Cheddar Fries', price: 45 }
        ]
      }
    };

    function renderHeroMenu() {
      const l = document.documentElement.lang === 'ar' ? 'ar' : 'en';
      const d = heroData[l];
      heroMenuList.innerHTML = '';
      let total = 0;
      const lines = [];

      d.items.forEach((it) => {
        const count = heroQty[it.id] || 0;
        if (count > 0) {
          total += count * it.price;
          lines.push(`${count}× ${it.name}`);
        }
        const row = document.createElement('div');
        row.className = 'hp-item';
        row.innerHTML = `
          <div class="hp-item-info">
            <span class="hp-item-name">${it.name}</span>
            <span class="hp-item-price">${it.price} ${d.cur}</span>
          </div>
          <div class="hp-qty">
            ${count > 0 ? `<button type="button" class="hp-btn" data-hdec="${it.id}" aria-label="Decrease ${it.name}">−</button><span class="hp-count">${count}</span>` : ''}
            <button type="button" class="hp-btn plus" data-hinc="${it.id}" aria-label="Add ${it.name}">+</button>
          </div>`;
        heroMenuList.appendChild(row);
      });

      heroMenuList.querySelectorAll('[data-hinc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          heroQty[btn.dataset.hinc] = (heroQty[btn.dataset.hinc] || 0) + 1;
          renderHeroMenu();
        });
      });
      heroMenuList.querySelectorAll('[data-hdec]').forEach((btn) => {
        btn.addEventListener('click', () => {
          heroQty[btn.dataset.hdec] = Math.max(0, (heroQty[btn.dataset.hdec] || 0) - 1);
          renderHeroMenu();
        });
      });

      const totEl = document.getElementById('heroMenuTotal');
      const waEl = document.getElementById('heroWaMsg');
      if (totEl) totEl.textContent = `${total} ${d.cur}`;
      if (waEl) {
        waEl.textContent = lines.length
          ? `${lines.join(' + ')} — ${d.lbl}: ${total} ${d.cur}`
          : d.empty;
      }
    }

    renderHeroMenu();
    document.querySelectorAll('[data-lang-btn]').forEach((b) => {
      b.addEventListener('click', () => setTimeout(renderHeroMenu, 0));
    });
  }

  /* 6. Ambient Scattering Sky-Blue & Gold Stars across entire page */
  const cv = document.getElementById('fx');
  if (cv && cv.getContext) {
    const cx = cv.getContext('2d');
    let P = [];
    let W = 0;
    let H = 0;
    let mx = -999;
    let my = -999;
    let running = true;

    function resize() {
      W = cv.width = window.innerWidth;
      H = cv.height = window.innerHeight;
      const count = W < 768 ? 28 : Math.min(68, Math.floor(W / 24));
      P = [];
      for (let i = 0; i < count; i++) {
        P.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: Math.random() * 1.7 + 0.5,
          vx: (Math.random() - 0.5) * 0.35,
          vy: -Math.random() * 0.32 - 0.08,
          a: Math.random() * 0.55 + 0.25,
          tw: Math.random() * Math.PI * 2,
          sky: i % 3 !== 0
        });
      }
    }

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', (e) => {
      mx = e.clientX;
      my = e.clientY;
    });
    document.addEventListener('visibilitychange', () => {
      running = !document.hidden;
      if (running && !reducedMotion) loop();
    });

    function draw() {
      cx.clearRect(0, 0, W, H);
      P.forEach((p) => {
        const dx = p.x - mx;
        const dy = p.y - my;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        if (d < 130) {
          p.x += (dx / d) * 1.8;
          p.y += (dy / d) * 1.8;
        }
        p.x += p.vx;
        p.y += p.vy;
        p.tw += 0.03;
        if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
        if (p.x < -5) p.x = W + 5;
        if (p.x > W + 5) p.x = -5;
        const alpha = Math.max(0.15, Math.min(0.9, p.a + Math.sin(p.tw) * 0.2));
        cx.beginPath();
        cx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        cx.fillStyle = p.sky ? `rgba(120,210,255,${alpha})` : `rgba(252,217,120,${alpha})`;
        cx.fill();
      });
    }

    function loop() {
      if (!running) return;
      draw();
      requestAnimationFrame(loop);
    }

    if (reducedMotion) draw();
    else if ('requestIdleCallback' in window) requestIdleCallback(() => loop(), { timeout: 1500 });
    else setTimeout(loop, 800);
  }

  /* 6. Hero Before/After Interactive Slider */
  (function initHeroCompare() {
    const stage = document.getElementById('hstage');
    if (!stage) return;
    const hs = stage.querySelector('.hs');
    const range = stage.querySelector('.hr');
    const knob = stage.querySelector('.hh b');
    const hint = stage.querySelector('.hint');
    const capWrap = stage.querySelector('.hcap');
    const capBefore = stage.querySelector('.cb');
    const capAfter = stage.querySelector('.ca');
    if (!hs || !range || !knob) return;

    let cur = 56;
    let raf = 0;
    let touched = false;
    let running = false;
    let inView = false;
    let dir = 0;
    let dragging = false;

    function fitCaption() {
      if (!capWrap || !capBefore || !capAfter) return;
      let maxH = 0;
      [capBefore, capAfter].forEach((el) => {
        const wasHidden = el.hidden;
        el.hidden = false;
        maxH = Math.max(maxH, el.offsetHeight);
        el.hidden = wasHidden;
      });
      if (maxH > 0) capWrap.style.minHeight = `${maxH}px`;
    }

    function setPos(v) {
      cur = v = Math.max(0, Math.min(100, v));
      hs.style.setProperty('--p', v.toFixed(2));
      hs.classList.toggle('hb-off', v <= 22);
      hs.classList.toggle('ha-off', v >= 78);
      range.value = String(Math.round(v));
      const isBefore = v >= 50;
      hs.setAttribute('data-d', isBefore ? 'b' : 'a');
      stage.setAttribute('data-state', isBefore ? 'before' : 'after');
      if (capBefore && capAfter) {
        capBefore.hidden = !isBefore;
        capAfter.hidden = isBefore;
      }
    }

    fitCaption();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitCaption);
    window.addEventListener('resize', fitCaption);
    new MutationObserver(() => setTimeout(fitCaption, 60)).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['lang']
    });

    function stopAuto() {
      touched = true;
      running = false;
      cancelAnimationFrame(raf);
      if (hint) hint.classList.add('gone');
    }

    function animateTo(to, dur, done) {
      cancelAnimationFrame(raf);
      const from = cur;
      const t0 = performance.now();
      function frame(now) {
        if (touched || !running) return;
        const k = Math.min(1, (now - t0) / dur);
        const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        setPos(from + (to - from) * eased);
        if (k < 1) raf = requestAnimationFrame(frame);
        else if (done) done();
      }
      raf = requestAnimationFrame(frame);
    }

    const REST = 58;
    const FAR = 12;
    setPos(REST);

    function leg() {
      if (touched || !running) return;
      const to = dir ? FAR : REST;
      dir = 1 - dir;
      animateTo(to, 1100, () => {
        if (!touched && running) setTimeout(leg, 650);
      });
    }

    function startAuto() {
      if (touched || running || reducedMotion) return;
      running = true;
      dir = 1;
      setTimeout(leg, 700);
    }

    function haltAuto() {
      running = false;
      cancelAnimationFrame(raf);
    }

    if (!reducedMotion && 'IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        const visible = entries[0].isIntersecting;
        if (visible && !inView && !touched) startAuto();
        if (!visible) haltAuto();
        inView = visible;
      }, { threshold: 0.45 }).observe(stage);
    }

    range.addEventListener('input', () => {
      stopAuto();
      setPos(Number(range.value));
    });
    ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => {
      range.addEventListener(ev, stopAuto, { passive: true });
    });

    function setFromPointer(e) {
      const rect = hs.getBoundingClientRect();
      setPos(((e.clientX - rect.left) / rect.width) * 100);
    }

    knob.addEventListener('pointerdown', (e) => {
      stopAuto();
      dragging = true;
      knob.setPointerCapture(e.pointerId);
      setFromPointer(e);
    });
    knob.addEventListener('pointermove', (e) => {
      if (dragging) setFromPointer(e);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => {
      knob.addEventListener(ev, () => { dragging = false; });
    });

    /* Subtle desktop glare + tilt */
    if (!reducedMotion && !window.matchMedia('(hover: none)').matches) {
      stage.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || dragging) return;
        const b = stage.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width - 0.5;
        const y = (e.clientY - b.top) / b.height - 0.5;
        stage.style.transform = `perspective(1000px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
        hs.style.setProperty('--gx', '0%');
      });
      stage.addEventListener('pointerleave', () => {
        stage.style.transform = '';
        hs.style.setProperty('--gx', '-100%');
      });
    }
  })();
}
