(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));

  function once(el, fn, threshold = 0.14) {
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) {
        io.disconnect();
        fn();
      }
    }, { threshold });
    io.observe(el);
  }

  /* -------------------------------------------------------------
     0. LUCIDE ICONS + MAGIC UI SPOTLIGHT CARDS + LIVE GITHUB API SCANNER
     ------------------------------------------------------------- */
  // Lucide icons
  addEventListener('DOMContentLoaded', () => {
    window.lucide?.createIcons?.();
  });
  window.lucide?.createIcons?.();

  // Window mode switcher: Live GitHub Scanner vs Sample Audit
  const panelLive = $('#panel-live');
  const panelDemo = $('#panel-demo');
  for (const tab of $$('[data-mode]')) {
    tab.addEventListener('click', () => {
      const mode = tab.dataset.mode;
      $$('[data-mode]').forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      if (panelLive) panelLive.hidden = mode !== 'live';
      if (panelDemo) panelDemo.hidden = mode !== 'demo';
    });
  }

  // Meaningful Live GitHub REST API Audit
  const ghForm = $('#gh-form');
  const ghInput = $('#gh-input');
  const ghStatus = $('#gh-status');
  const ghName = $('#gh-name');
  const ghDesc = $('#gh-desc');
  const ghLang = $('#gh-lang');
  const ghSize = $('#gh-size');
  const ghCut = $('#gh-cut');
  const ghTime = $('#gh-time');
  const ghFindings = $('#gh-findings');
  const ghEmailCta = $('#gh-email-cta');

  function parseGitHubRepo(raw) {
    const s = raw.trim().replace(/\.git$/, '').replace(/\/+$/, '');
    const m = s.match(/(?:github\.com\/)?([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/);
    return m ? `${m[1]}/${m[2]}` : null;
  }

  async function scanGitHubRepo(raw) {
    const slug = parseGitHubRepo(raw);
    if (!slug) {
      ghStatus.className = 'gh-status err';
      ghStatus.textContent = 'enter a valid public github repo like owner/repo or https://github.com/owner/repo';
      return;
    }
    ghInput.value = slug;
    ghStatus.className = 'gh-status';
    ghStatus.textContent = `inspecting ${slug}...`;
    ghFindings.hidden = true;

    try {
      const [repoRes, langRes] = await Promise.all([
        fetch(`https://api.github.com/repos/${slug}`, { headers: { Accept: 'application/vnd.github+json' } }),
        fetch(`https://api.github.com/repos/${slug}/languages`, { headers: { Accept: 'application/vnd.github+json' } })
      ]);
      if (!repoRes.ok) {
        throw new Error(repoRes.status === 404 ? 'repository not found (make sure it is public)' : `github api error (${repoRes.status})`);
      }
      const data = await repoRes.json();
      const langs = langRes.ok ? Object.keys(await langRes.json()).slice(0, 3) : [];
      const stackText = langs.length ? langs.join(', ') : (data.language || 'Multi-language');

      const sizeKb = Number(data.size || 0);
      const estLoc = Math.max(500, Math.round(sizeKb * 16));
      const locLabel = estLoc >= 1000 ? `~${Math.round(estLoc / 1000).toLocaleString()}k lines` : `~${estLoc} lines`;
      const targetCut = sizeKb > 5000 ? '45–65% smaller' : (sizeKb > 800 ? '35–55% smaller' : '25–40% smaller');

      ghName.textContent = data.full_name;
      ghDesc.textContent = data.description || 'Ready for a free senior engineering & security audit.';
      ghLang.textContent = stackText;
      ghSize.textContent = locLabel;
      ghCut.textContent = targetCut;
      ghTime.textContent = '24h audit · 1 wk fix';

      ghFindings.innerHTML = `
        <div class="gh-find warn">
          <b>1. cut bloat &amp; duplicates</b>
          consolidate copy-pasted ${data.language || 'app'} code and remove dead files (${targetCut}).
        </div>
        <div class="gh-find warn">
          <b>2. security &amp; access audit</b>
          check logins, permissions, leaked secrets, and vulnerable packages before launch.
        </div>
        <div class="gh-find ok">
          <b>3. guardrails + warranty</b>
          full QA safety checklist, clean rules for future AI edits, and a 14-day regression warranty.
        </div>
      `;
      ghFindings.hidden = false;

      const body = `Hi Deslop team,\n\nI'd like a free codebase & security analysis for our repo:\n\n- Repo: https://github.com/${data.full_name}\n- Tech stack: ${stackText}\n- Estimated size: ${locLabel}\n- Main pain points: \n\nThanks!`;
      ghEmailCta.href = `mailto:tech@kiksstudios.com?subject=${encodeURIComponent(`Free Repo Analysis — ${data.full_name}`)}&body=${encodeURIComponent(body)}`;

      ghStatus.textContent = `✓ ready — preview generated for ${data.full_name}`;
    } catch (err) {
      ghStatus.className = 'gh-status err';
      ghStatus.textContent = err.message || 'could not reach github api';
    }
  }

  /* -------------------------------------------------------------
     FAULTY DUSK-STYLE SLOPBOT (EYE-TRACK + GLITCH/BUG + CLICK-TO-DESLOP)
     ------------------------------------------------------------- */
  const bots = $$('[data-slopbot]');
  if (bots.length) {
    const botMarkup = (tone) => `
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <!-- Slightly bent faulty antenna with spark LED -->
        <path d="M32 14L35 6" stroke="${tone}" stroke-width="3.2" stroke-linecap="round"/>
        <circle class="sb-led sb-spark" cx="35.5" cy="5.5" r="3.4" fill="#ff6b1a"/>
        <!-- Side ears -->
        <rect x="4" y="27" width="5" height="12" rx="2.5" fill="${tone}" opacity="0.85"/>
        <rect x="55" y="27" width="5" height="12" rx="2.5" fill="${tone}" opacity="0.85"/>
        <!-- Main rounded bot chassis -->
        <rect x="8" y="13" width="48" height="44" rx="15" fill="${tone}"/>
        <!-- Inner dark visor screen -->
        <rect x="14" y="20" width="36" height="28" rx="9" fill="#0d0e14"/>
        <!-- Subtle glitch scan bar -->
        <rect class="sb-glitch" x="15" y="31" width="34" height="3.2" rx="1.5" fill="#ff6b1a"/>
        <!-- Diagonal hairline crack on visor corner -->
        <path class="sb-crack" d="M43 20.5L39 26.5L42.5 29.5L38 35" stroke="#93c5fd" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
        <!-- Tracking eyes -->
        <g class="sb-eyes">
          <rect class="sb-eye sb-eye-l" x="21" y="29" width="6.5" height="10" rx="3.25" fill="#ffffff"/>
          <rect class="sb-eye sb-eye-r" x="36.5" y="29" width="6.5" height="10" rx="3.25" fill="#ff7a2f"/>
          <!-- Healthy happy arcs shown when clicked/deslopped -->
          <path class="sb-happy" d="M20.5 35.5C22 31.5 26 31.5 27.5 35.5" stroke="#16b364" stroke-width="3" stroke-linecap="round"/>
          <path class="sb-happy" d="M36.5 35.5C38 31.5 42 31.5 43.5 35.5" stroke="#16b364" stroke-width="3" stroke-linecap="round"/>
        </g>
        <!-- Tiny latched bug/micro-virus on top-right shoulder -->
        <g class="sb-bug">
          <circle cx="51" cy="14" r="5.2" fill="#16b364" stroke="#ffffff" stroke-width="1.5"/>
          <path d="M48.5 9.2L47 6.8M53.5 9.2L55 6.8M46 14H44M58 14H56" stroke="#16b364" stroke-width="1.5" stroke-linecap="round"/>
          <circle cx="49.4" cy="13.5" r="0.9" fill="#0d0e14"/>
          <circle cx="52.6" cy="13.5" r="0.9" fill="#0d0e14"/>
        </g>
      </svg>`;

    for (const bot of bots) {
      bot.innerHTML = botMarkup(bot.dataset.tone || '#18181f');
      let popTimer = 0;
      bot.addEventListener('click', () => {
        const fixed = bot.classList.toggle('is-fixed');
        bot.classList.remove('is-popping');
        void bot.offsetWidth;
        bot.classList.add('is-popping');
        clearTimeout(popTimer);
        if (fixed) {
          bot.classList.add('show-pop');
          popTimer = setTimeout(() => bot.classList.remove('show-pop'), 1600);
        } else {
          bot.classList.remove('show-pop');
        }
      });
    }

    if (fine && !still) {
      addEventListener('pointermove', (e) => {
        for (const bot of bots) {
          const r = bot.getBoundingClientRect();
          if (r.bottom < -40 || r.top > innerHeight + 40) continue;
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          const dist = Math.hypot(dx, dy) || 1;
          const pull = Math.min(3.2, dist / 95);
          bot.style.setProperty('--ex', `${((dx / dist) * pull).toFixed(2)}px`);
          bot.style.setProperty('--ey', `${((dy / dist) * pull).toFixed(2)}px`);
        }
      }, { passive: true });
    }
  }

  /* -------------------------------------------------------------
     COLORFUL INTERACTIVE SERVICE-SHOWCASE STAGES (HOVER / CLICK)
     ------------------------------------------------------------- */
  for (const stage of $$('[data-service-stage]')) {
    const pills = $$('[data-svc]', stage);
    const out = $('[data-svc-out]', stage);
    const activate = (pill) => {
      pills.forEach((p) => p.classList.toggle('is-on', p === pill));
      stage.dataset.theme = pill.dataset.svc;
      if (out && pill.dataset.copyLine) out.textContent = pill.dataset.copyLine;
    };
    for (const pill of pills) {
      pill.addEventListener('pointerenter', () => activate(pill));
      pill.addEventListener('focus', () => activate(pill));
      pill.addEventListener('click', () => activate(pill));
    }
  }

  ghForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    scanGitHubRepo(ghInput.value);
  });
  for (const chip of $$('[data-repo]')) {
    chip.addEventListener('click', () => scanGitHubRepo(chip.dataset.repo));
  }

  /* -------------------------------------------------------------
     1. LIVE AUDIT WORKBENCH (Zero-code, customer-friendly impact view)
     ------------------------------------------------------------- */
  const BASE_LOC = 100400;
  const findings = [
    {
      id: 'security',
      title: 'security & access holes',
      short: 'security & auth',
      sub: 'admin access & exposed keys',
      cut: 11300,
      fixed: false,
      desc: 'AI-generated pages often skip permission checks and accidentally leak private keys or leave search inputs open to attacks.',
      beforeTitle: 'open admin access & leaked keys',
      beforeText: 'Any logged-in user could query other customers’ data, and an admin secret key was shipped in the browser.',
      afterTitle: 'locked down & audited',
      afterText: 'Strict role checks on every route, safe database queries, rotated secrets, and automated security checks on every update.',
      pills: ['0 critical vulnerabilities', 'strict role checks', 'secrets secured']
    },
    {
      id: 'dates',
      title: '14 copies of the same logic',
      short: 'duplicated code',
      sub: '14× copy-pasted helpers',
      cut: 18400,
      fixed: false,
      desc: 'When an AI loses track of a growing project, it rewrites the same helpers over and over—each with slightly different bugs.',
      beforeTitle: '14 separate date & billing helpers',
      beforeText: 'Fixing one timezone or pricing bug meant hunting down 14 copies scattered across the app—and missing 2 every time.',
      afterTitle: '1 clean source of truth',
      afterText: 'All 14 copies collapsed into one reliable module. Every screen stays consistent and future edits take minutes.',
      pills: ['14 copies → 1', '-18,400 lines cut', 'consistent everywhere']
    },
    {
      id: 'framework',
      title: 'fragile custom architecture',
      short: 'hand-rolled bloat',
      sub: 'custom state & memory leaks',
      cut: 21200,
      fixed: false,
      desc: 'Instead of using proven tools, AI agents often invent thousands of lines of custom plumbing that slow the app down.',
      beforeTitle: '21,200 lines of custom plumbing',
      beforeText: 'Pages slowed down over time from memory leaks, and new engineers needed weeks just to understand how data flowed.',
      afterTitle: 'proven standard foundation',
      afterText: 'Replaced with a clean, industry-standard library. Faster load times, zero memory leaks, easy for any engineer to extend.',
      pills: ['memory leaks gone', '-21,200 lines cut', 'faster app speed']
    },
    {
      id: 'api',
      title: 'slow & brittle data fetching',
      short: 'brittle integrations',
      sub: '27 separate wrappers',
      cut: 14900,
      fixed: false,
      desc: '27 separate screens each handled logins, retries, and errors differently—so adding one feature routinely broke two others.',
      beforeTitle: '27 fragile data connectors',
      beforeText: 'A single login or API update broke random screens across the app and caused slow, repeated database calls.',
      afterTitle: '1 unified, reliable layer',
      afterText: 'One shared layer handles logins, retries, and errors cleanly—so your team can ship new features 3× faster.',
      pills: ['27 wrappers → 1', '3× faster shipping', 'zero broken screens']
    }
  ];

  let activeId = findings[0].id;
  let displayedLoc = BASE_LOC;
  let locFrame = 0;

  const tabsEl = $('#wb-tabs');
  const locEl = $('#wb-loc');
  const pctEl = $('#wb-pct');
  const barEl = $('#wb-bar');
  const targetEl = $('#wb-target');
  const titleEl = $('#wb-title');
  const descEl = $('#wb-desc');
  const impactEl = $('#wb-impact');
  const pillsEl = $('#wb-pills');
  const toggleBtn = $('#wb-toggle');
  const allBtn = $('#wb-all');

  function animateLoc(to) {
    cancelAnimationFrame(locFrame);
    if (still) {
      displayedLoc = to;
      locEl.textContent = displayedLoc.toLocaleString();
      return;
    }
    const from = displayedLoc;
    const start = performance.now();
    const dur = 440;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      displayedLoc = Math.round(from + (to - from) * ease);
      locEl.textContent = displayedLoc.toLocaleString();
      if (t < 1) locFrame = requestAnimationFrame(step);
    };
    locFrame = requestAnimationFrame(step);
  }

  function renderWorkbench() {
    const totalCut = findings.reduce((sum, f) => sum + (f.fixed ? f.cut : 0), 0);
    const currentLoc = BASE_LOC - totalCut;
    const pctCut = Math.round((totalCut / BASE_LOC) * 100);
    const allFixed = findings.every((f) => f.fixed);

    animateLoc(currentLoc);
    pctEl.textContent = `${pctCut}% cut`;
    barEl.style.width = `${Math.max(8, (currentLoc / BASE_LOC) * 100)}%`;
    barEl.classList.toggle('clean', pctCut >= 50);
    targetEl.textContent = allFixed
      ? `100,400 → ${currentLoc.toLocaleString()} (-${pctCut}%)`
      : `target: 35,000 (-65%)`;
    allBtn.textContent = allFixed ? 'reset' : 'deslop all';

    tabsEl.innerHTML = findings.map((f) => `
      <li>
        <button type="button" class="wb-item ${f.fixed ? 'is-fixed' : ''}" role="tab"
          aria-selected="${f.id === activeId}" data-wb-id="${f.id}">
          <b>${f.short}</b>
          <span class="wb-badge">${f.fixed ? 'clean' : '-' + (f.cut / 1000).toFixed(1) + 'k'}</span>
          <small>${f.sub}</small>
        </button>
      </li>
    `).join('');

    const cur = findings.find((f) => f.id === activeId);
    titleEl.textContent = cur.title;
    descEl.textContent = cur.desc;
    toggleBtn.textContent = cur.fixed ? '✓ fixed' : 'fix this';
    toggleBtn.classList.toggle('is-fixed', cur.fixed);

    if (impactEl) {
      impactEl.innerHTML = `
        <div class="impact-card is-before ${cur.fixed ? 'dim' : 'active'}">
          <span class="impact-tag">before · ai slop</span>
          <b>${cur.beforeTitle}</b>
          <p>${cur.beforeText}</p>
        </div>
        <div class="impact-card is-after ${cur.fixed ? 'active' : 'dim'}">
          <span class="impact-tag">after · 1 week with deslop</span>
          <b>${cur.afterTitle}</b>
          <p>${cur.afterText}</p>
        </div>
      `;
      impactEl.classList.remove('flash');
      void impactEl.offsetWidth;
      impactEl.classList.add('flash');
    }

    if (pillsEl) {
      pillsEl.innerHTML = cur.pills.map((p) =>
        `<span class="impact-pill ${cur.fixed ? 'ok' : ''}">${cur.fixed ? '✓ ' : ''}${p}</span>`
      ).join('');
    }
  }

  function cheerPeekBots() {}

  tabsEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-wb-id]');
    if (!btn) return;
    activeId = btn.dataset.wbId;
    renderWorkbench();
  });
  toggleBtn?.addEventListener('click', () => {
    const cur = findings.find((f) => f.id === activeId);
    cur.fixed = !cur.fixed;
    renderWorkbench();
    if (cur.fixed) cheerPeekBots();
  });
  allBtn?.addEventListener('click', () => {
    const allFixed = findings.every((f) => f.fixed);
    findings.forEach((f) => { f.fixed = !allFixed; });
    renderWorkbench();
    if (!allFixed) cheerPeekBots();
  });
  if (tabsEl) renderWorkbench();

  /* -------------------------------------------------------------
     2. RAUNO-STYLE HORIZONTAL SCROLL RAIL (Drag + Buttons + Progress)
     ------------------------------------------------------------- */
  const track = $('#rail-track');
  const prog = $('#rail-prog');
  if (track) {
    const updateProg = () => {
      const max = track.scrollWidth - track.clientWidth;
      const pct = max > 0 ? Math.min(100, Math.max(18, (track.scrollLeft / max) * 100)) : 100;
      if (prog) prog.style.width = `${pct.toFixed(1)}%`;
    };
    track.addEventListener('scroll', updateProg, { passive: true });
    addEventListener('resize', updateProg, { passive: true });
    updateProg();

    $('#rail-prev')?.addEventListener('click', () => {
      track.scrollBy({ left: -360, behavior: 'smooth' });
    });
    $('#rail-next')?.addEventListener('click', () => {
      track.scrollBy({ left: 360, behavior: 'smooth' });
    });

    // Pointer drag-to-scroll
    let down = false, startX = 0, startLeft = 0;
    track.addEventListener('pointerdown', (e) => {
      down = true;
      startX = e.clientX;
      startLeft = track.scrollLeft;
      track.classList.add('dragging');
      track.setPointerCapture(e.pointerId);
    });
    track.addEventListener('pointermove', (e) => {
      if (!down) return;
      track.scrollLeft = startLeft - (e.clientX - startX);
    });
    const endDrag = () => {
      down = false;
      track.classList.remove('dragging');
    };
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
  }

  /* -------------------------------------------------------------
     3. DRAGGABLE SPRING STICKERS & CLICK-TO-ZAP SPHERICAL VIRUSES
     ------------------------------------------------------------- */
  if (!still) {
    for (const el of $$('[data-sticker]')) {
      let id = null, sx = 0, sy = 0;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        id = e.pointerId;
        el.setPointerCapture(id);
        sx = e.clientX;
        sy = e.clientY;
        el.style.transition = 'none';
        el.classList.add('held');
      });
      el.addEventListener('pointermove', (e) => {
        if (e.pointerId !== id) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        const rot = Math.max(-18, Math.min(18, dx / 10)).toFixed(1);
        el.style.transform = `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(1.08)`;
      });
      const drop = () => {
        if (id === null) return;
        id = null;
        el.classList.remove('held');
        el.style.transition = 'transform 0.6s cubic-bezier(0.3, 1.55, 0.5, 1)';
        el.style.transform = '';
      };
      el.addEventListener('pointerup', drop);
      el.addEventListener('pointercancel', drop);
    }
  }

  for (const wrap of $$('[data-zap]')) {
    wrap.addEventListener('click', () => zapVirus(wrap));
  }

  // Alive dusk.bot-style blinking & cursor-tracking eyes on every virus mascot
  const vBots = $$('.v-bot');
  if (!still && vBots.length) {
    // Independent natural random blinking per virus
    for (const bot of vBots) {
      const scheduleBlink = () => {
        const delay = 1800 + Math.random() * 4200;
        setTimeout(() => {
          bot.classList.add('is-blink');
          setTimeout(() => {
            bot.classList.remove('is-blink');
            scheduleBlink();
          }, 135);
        }, delay);
      };
      scheduleBlink();
    }

    // Subtle cursor-tracking eye gaze (snapped cleanly on the pixel grid)
    if (fine) {
      let eyeFrame = 0, px = -1, py = -1;
      const updateEyes = () => {
        eyeFrame = 0;
        for (const bot of vBots) {
          const eyes = $('.v-eyes', bot);
          if (!eyes) continue;
          const r = bot.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight) continue;
          const dx = px - (r.left + r.width / 2);
          const dy = py - (r.top + r.height / 2);
          const ang = Math.atan2(dy, dx);
          const dist = Math.min(1, Math.hypot(dx, dy) / 260);
          const ox = Math.round(Math.cos(ang) * 4 * dist);
          const oy = Math.round(Math.sin(ang) * 3.5 * dist);
          eyes.style.transform = `translate(${ox}px, ${oy}px)`;
        }
      };
      addEventListener('pointermove', (e) => {
        px = e.clientX;
        py = e.clientY;
        eyeFrame ||= requestAnimationFrame(updateEyes);
      }, { passive: true });
    }
  }

  const faqWrap = $('#faq-guy')?.closest('[data-zap]');
  for (const det of $$('.qs details')) {
    det.addEventListener('toggle', () => {
      if (!det.open || !faqWrap) return;
      zapVirus(faqWrap, 900);
    });
  }

  /* -------------------------------------------------------------
     4. SCANNER CARD, GUARDRAILS, EDITABLE QA & PR REACTION
     ------------------------------------------------------------- */
  const scanView = $('[data-play="scan"]');
  if (scanView) {
    const ptr = $('.ptr', scanView);
    const rows = $$('.scan-list li', scanView);
    const take = $('[data-take]', scanView);
    let held = false;

    const hot = (row) => rows.forEach((r) => r.classList.toggle('hot', r === row));

    take.addEventListener('click', () => {
      held = !held;
      take.setAttribute('aria-pressed', String(held));
      take.textContent = held ? 'give it back' : 'take the mouse';
      scanView.style.cursor = held ? 'none' : '';
      ptr.classList.remove('glide');
      ptr.classList.toggle('on', held);
      if (!held) hot(rows[0]);
    });

    scanView.addEventListener('pointermove', (e) => {
      if (!held) return;
      const b = scanView.getBoundingClientRect();
      ptr.style.transform = `translate(${e.clientX - b.left - 2}px, ${e.clientY - b.top - 2}px)`;
      const hit = e.target.closest('.scan-list li');
      if (hit) hot(hit);
    });
  }

  const guardList = $('#guard-list');
  const guardStatus = $('#guard-status');
  if (guardList && guardStatus) {
    const updateGuards = () => {
      const toggles = $$('.toggle', guardList);
      const onCount = toggles.filter((t) => t.getAttribute('aria-checked') === 'true').length;
      guardStatus.textContent = `${onCount} / ${toggles.length} active`;
      guardStatus.style.background = onCount <= 1 ? 'var(--t-rose)' : 'var(--t-mint)';
      guardStatus.style.color = onCount <= 1 ? '#b5241b' : '#0d7a43';
    };
    guardList.addEventListener('click', (e) => {
      const btn = e.target.closest('.toggle');
      if (!btn) return;
      const next = btn.getAttribute('aria-checked') !== 'true';
      btn.setAttribute('aria-checked', String(next));
      btn.closest('li').classList.toggle('is-off', !next);
      updateGuards();
    });
  }

  const note = $('[data-note]');
  if (note) {
    const original = note.textContent;
    note.contentEditable = 'true';
    note.setAttribute('role', 'textbox');
    note.spellcheck = false;
    note.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); note.blur(); } });
    note.addEventListener('input', () => { $('[data-note-foot]').textContent = 'edited by you'; });
    note.addEventListener('blur', () => { if (!note.textContent.trim()) note.textContent = original; });
    $('[data-edit]')?.addEventListener('click', () => {
      note.focus();
      const sel = getSelection();
      sel.selectAllChildren(note);
      sel.collapseToEnd();
    });
    if (!still) {
      once(note, async () => {
        for (let i = 1; i <= original.length; i++) {
          if (document.activeElement === note) return;
          note.textContent = original.slice(0, i);
          await wait(30);
        }
      }, 0.7);
    }
  }

  const reactBtn = $('[data-react]');
  reactBtn?.addEventListener('click', () => {
    const voted = reactBtn.classList.toggle('voted');
    $('[data-count]', reactBtn).textContent = voted ? '4' : '3';
  });

  /* -------------------------------------------------------------
     5. SILKY SMOOTH PROPORTIONAL PAY CALCULATOR + PRESET GLIDE
     ------------------------------------------------------------- */
  const slTarget = $('#sl-target');
  const slActual = $('#sl-actual');
  const lblTarget = $('#lbl-target');
  const lblActual = $('#lbl-actual');
  const calcPrice = $('#calc-price');
  const calcExplain = $('#calc-explain');
  const seg = $('[data-seg]');

  let shownPct = 100, priceFrame = 0, sliderFrame = 0;

  function placeSeg() {
    if (!seg) return;
    const ind = $('.seg-ind', seg);
    const active = $('[aria-pressed="true"]', seg);
    if (!ind || !active) return;
    ind.style.clipPath = `inset(${active.offsetTop}px ${seg.clientWidth - active.offsetLeft - active.offsetWidth}px ${seg.clientHeight - active.offsetTop - active.offsetHeight}px ${active.offsetLeft}px round 999px)`;
  }

  function setSliderFill(input) {
    const pct = ((Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min))) * 100;
    input.style.setProperty('--fill', `${pct.toFixed(2)}%`);
  }

  function animatePct(to) {
    cancelAnimationFrame(priceFrame);
    if (still) { shownPct = to; calcPrice.textContent = `${to}%`; return; }
    const from = shownPct, start = performance.now(), dur = 220;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      shownPct = Math.round(from + (to - from) * ease);
      calcPrice.textContent = `${shownPct}%`;
      if (t < 1) priceFrame = requestAnimationFrame(step);
      else { shownPct = to; calcPrice.textContent = `${to}%`; }
    };
    priceFrame = requestAnimationFrame(step);
  }

  function updateCalculator(instant = false) {
    if (!slTarget || !slActual) return;
    setSliderFill(slTarget);
    setSliderFill(slActual);
    const target = Number(slTarget.value), actual = Number(slActual.value);
    lblTarget.textContent = `${target}%`;
    lblActual.textContent = `${actual}%`;
    const payPct = Math.min(100, Math.round((actual / target) * 100));
    if (instant) { shownPct = payPct; calcPrice.textContent = `${payPct}%`; }
    else animatePct(payPct);

    if (actual === 0) calcExplain.textContent = '0% delivered means you pay nothing.';
    else if (actual < target) calcExplain.textContent = `promised ${target}% and delivered ${actual}% — you pay only ${payPct}% of the agreed fee.`;
    else if (actual === target) calcExplain.textContent = `100% of the ${target}% target hit — full agreed fee, zero surprises.`;
    else calcExplain.textContent = `beat the ${target}% target with ${actual}% — still capped at 100% of the agreed fee.`;
  }

  function glideSliders(toTarget, toActual) {
    cancelAnimationFrame(sliderFrame);
    if (still) { slTarget.value = toTarget; slActual.value = toActual; updateCalculator(true); return; }
    const fromT = Number(slTarget.value), fromA = Number(slActual.value), start = performance.now(), dur = 360;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      slTarget.value = Math.round(fromT + (toTarget - fromT) * ease);
      slActual.value = Math.round(fromA + (toActual - fromA) * ease);
      updateCalculator(true);
      if (t < 1) sliderFrame = requestAnimationFrame(tick);
    };
    sliderFrame = requestAnimationFrame(tick);
  }

  if (seg) {
    placeSeg();
    if ('ResizeObserver' in window) new ResizeObserver(placeSeg).observe(seg);
    seg.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      $$('button', seg).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      placeSeg();
      if (btn.dataset.preset === 'miss') glideSliders(50, 20);
      if (btn.dataset.preset === 'hit') glideSliders(50, 50);
      if (btn.dataset.preset === 'beat') glideSliders(50, 65);
    });
  }
  slTarget?.addEventListener('input', () => { cancelAnimationFrame(sliderFrame); updateCalculator(false); });
  slActual?.addEventListener('input', () => { cancelAnimationFrame(sliderFrame); updateCalculator(false); });
  updateCalculator(true);

  /* -------------------------------------------------------------
     6. COPY EMAIL + SMART MAILTO FALLBACK (GMAIL WEB / COPY) + SPRING ARROW
     ------------------------------------------------------------- */
  for (const b of $$('[data-copy]')) {
    b.addEventListener('click', async () => {
      const label = b.dataset.label || (b.dataset.label = b.textContent);
      try { await navigator.clipboard.writeText(b.dataset.copy); } catch {}
      b.textContent = `copied ${b.dataset.copy}`;
      setTimeout(() => { b.textContent = label; }, 1600);
    });
  }

  // If clicking a mailto: link doesn't open a desktop mail app, offer 1-click Gmail Web compose + copy
  let mailToast = null;
  function showMailFallback(href) {
    const u = new URL(href);
    const to = u.pathname;
    const su = u.searchParams.get('subject') || '';
    const body = u.searchParams.get('body') || '';
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(su)}&body=${encodeURIComponent(body)}`;

    if (!mailToast) {
      mailToast = document.createElement('div');
      mailToast.className = 'mail-toast';
      mailToast.setAttribute('role', 'status');
      document.body.append(mailToast);
    }
    mailToast.innerHTML = `
      <span>no mail app opened?</span>
      <a class="mt-gmail" href="${gmailUrl}" target="_blank" rel="noopener">open in Gmail</a>
      <button type="button" class="mt-copy">copy email</button>
      <button type="button" class="mt-close" aria-label="Dismiss">×</button>
    `;
    $('.mt-copy', mailToast).addEventListener('click', async (e) => {
      try { await navigator.clipboard.writeText(to); } catch {}
      e.target.textContent = 'copied!';
      setTimeout(() => { e.target.textContent = 'copy email'; }, 1400);
    });
    $('.mt-close', mailToast).addEventListener('click', () => mailToast.classList.remove('open'));
    requestAnimationFrame(() => mailToast.classList.add('open'));
  }

  for (const link of $$('a[href^="mailto:"]')) {
    link.addEventListener('click', () => {
      let leftPage = false;
      const onBlur = () => { leftPage = true; };
      addEventListener('blur', onBlur, { once: true });
      setTimeout(() => {
        removeEventListener('blur', onBlur);
        if (!leftPage) showMailFallback(link.href);
      }, 450);
    });
  }

  const cta = $('.end-sheet .btn.dark');
  if (cta && fine && !still) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    const line = document.createElementNS(NS, 'path');
    const head = document.createElementNS(NS, 'path');
    svg.setAttribute('class', 'aim');
    svg.setAttribute('aria-hidden', 'true');
    line.setAttribute('class', 'aim-line');
    head.setAttribute('class', 'aim-head');
    svg.append(line, head);
    document.body.append(svg);

    const REACH = 640, K = 0.14, DAMP = 0.7;
    const spring = () => ({ x: 0, y: 0, vx: 0, vy: 0 });
    const pts = { s: spring(), a: spring(), b: spring(), e: spring() };
    let mx = -1, my = -1, show = 0, frame = 0, fresh = true;

    const pull = (p, x, y) => {
      if (fresh) { p.x = x; p.y = y; p.vx = p.vy = 0; return; }
      p.vx = (p.vx + (x - p.x) * K) * DAMP;
      p.vy = (p.vy + (y - p.y) * K) * DAMP;
      p.x += p.vx;
      p.y += p.vy;
    };
    const f = (n) => n.toFixed(1);

    const tick = () => {
      frame = 0;
      const r = cta.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const inside = mx >= r.left - 8 && mx <= r.right + 8 && my >= r.top - 8 && my <= r.bottom + 8;
      const d = Math.hypot(mx - cx, my - cy);
      const edge = Math.hypot(Math.max(r.left - mx, 0, mx - r.right), Math.max(r.top - my, 0, my - r.bottom));
      const want = (mx < 0 || inside || r.bottom < 0 || r.top > innerHeight)
        ? 0
        : Math.max(0, Math.min(1, (REACH - d) / 220, (edge - 36) / 140));

      const side = mx < cx && cx - mx - r.width / 2 > Math.abs(my - cy) * 0.8;
      const dir = side ? [mx < cx ? 1 : -1, 0] : [0, my < cy ? 1 : -1];
      const ex = side ? (mx < cx ? r.left - 12 : r.right + 12) : Math.min(Math.max(mx, r.left + 24), r.right - 24);
      const ey = side ? cy : (my < cy ? r.top - 10 : r.bottom + 10);
      const span = Math.hypot(ex - mx, ey - my);
      const reachIn = Math.min(Math.max(span * 0.42, 36), 210);
      const ax = mx + (ex - mx) * 0.42;
      const ay = my + Math.min(span * 0.28, 120) * (ey >= my ? 0.4 : 1);
      const bx = ex - dir[0] * reachIn, by = ey - dir[1] * reachIn;
      const lx = ax - mx, ly = ay - my, ll = Math.hypot(lx, ly) || 1;
      pull(pts.s, mx + (lx / ll) * 16, my + (ly / ll) * 16);
      pull(pts.a, ax, ay);
      pull(pts.b, bx, by);
      pull(pts.e, ex, ey);
      fresh = false;
      show += (want - show) * 0.16;

      const { s: S, a: A, b: B, e: E } = pts;
      line.setAttribute('d', `M${f(S.x)} ${f(S.y)}C${f(A.x)} ${f(A.y)} ${f(B.x)} ${f(B.y)} ${f(E.x)} ${f(E.y)}`);
      const tx = E.x - B.x, ty = E.y - B.y, tl = Math.hypot(tx, ty) || 1;
      const ux = tx / tl, uy = ty / tl, w = 0.52, h = 12;
      const wing = (sg) => [E.x - h * (ux * Math.cos(w) + sg * uy * Math.sin(w)), E.y - h * (uy * Math.cos(w) - sg * ux * Math.sin(w))];
      const [p1, p2] = [wing(1), wing(-1)];
      head.setAttribute('d', `M${f(p1[0])} ${f(p1[1])}L${f(E.x)} ${f(E.y)}L${f(p2[0])} ${f(p2[1])}`);
      svg.style.opacity = show.toFixed(3);
      const moving = Math.abs(S.vx) + Math.abs(S.vy) + Math.abs(E.vx) + Math.abs(E.vy) > 0.05;
      if (show > 0.01 || want > 0 || moving) frame = requestAnimationFrame(tick);
      else fresh = true;
    };
    const go = () => { frame ||= requestAnimationFrame(tick); };
    addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; go(); }, { passive: true });
    addEventListener('scroll', go, { passive: true });
    document.addEventListener('pointerleave', () => { mx = -1; go(); });
  }

  /* -------------------------------------------------------------
     7. FLOATING DOCK SCROLL-SPY
     ------------------------------------------------------------- */
  const dockLinks = $$('[data-dock]');
  if (dockLinks.length && 'IntersectionObserver' in window) {
    const map = new Map(dockLinks.map((a) => [a.dataset.dock, a]));
    const spy = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          dockLinks.forEach((a) => a.classList.remove('is-active'));
          map.get(entry.target.id)?.classList.add('is-active');
        }
      }
    }, { rootMargin: '-35% 0px -50% 0px' });
    for (const id of map.keys()) {
      const sec = document.getElementById(id);
      if (sec) spy.observe(sec);
    }
  }

  /* -------------------------------------------------------------
     8. SCROLL REVEALS & SECTION CHOREOGRAPHY
     ------------------------------------------------------------- */
  const revealEls = $$('[data-reveal]');
  if (still || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      }
    }, { threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  }

  const choreoTargets = $$('.hero-stage, .what-sec, .team-sec');
  if (still || !('IntersectionObserver' in window)) {
    choreoTargets.forEach((el) => el.classList.add('is-in'));
  } else {
    for (const sec of choreoTargets) {
      once(sec, () => {
        sec.classList.add('is-in');
        if (sec.id === 'what') {
          const gList = $('#guard-list'), gStatus = $('#guard-status');
          if (gList && gStatus) {
            const toggles = $$('.toggle', gList);
            toggles.forEach((t) => { t.setAttribute('aria-checked', 'false'); t.closest('li').classList.add('is-off'); });
            gStatus.textContent = `0 / ${toggles.length} active`;
            toggles.forEach((t, idx) => {
              setTimeout(() => {
                t.setAttribute('aria-checked', 'true');
                t.closest('li').classList.remove('is-off');
                const onCount = toggles.filter((x) => x.getAttribute('aria-checked') === 'true').length;
                gStatus.textContent = `${onCount} / ${toggles.length} active`;
              }, 340 + idx * 140);
            });
          }

          const sv = $('[data-play="scan"]');
          if (sv) {
            const ptr = $('.ptr', sv), rows = $$('.scan-list li', sv), takeBtn = $('[data-take]', sv);
            const glideTo = (row) => {
              if (takeBtn.getAttribute('aria-pressed') === 'true') return;
              const b = sv.getBoundingClientRect(), r = row.getBoundingClientRect();
              ptr.style.transform = `translate(${r.left - b.left + r.width * 0.56}px, ${r.top - b.top + r.height * 0.5}px)`;
              rows.forEach((x) => x.classList.toggle('hot', x === row));
            };
            (async () => {
              await wait(420);
              if (takeBtn.getAttribute('aria-pressed') === 'true') return;
              ptr.classList.add('on', 'glide');
              for (const idx of [0, 1, 2, 0]) {
                if (takeBtn.getAttribute('aria-pressed') === 'true') break;
                glideTo(rows[idx]);
                await wait(600);
              }
              if (takeBtn.getAttribute('aria-pressed') !== 'true') ptr.classList.remove('on', 'glide');
            })();
          }
        }
      }, 0.14);
    }
  }
})();
