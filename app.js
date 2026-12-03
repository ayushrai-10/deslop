(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));

  function once(el, fn, threshold = 0.4) {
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
     1. INTERACTIVE HERO WORKBENCH (Live scc Codebase De-Slopper)
     ------------------------------------------------------------- */
  const BASE_LOC = 100400;
  const findings = [
    {
      id: 'security',
      title: 'auth bypass & raw SQL injection',
      short: 'auth-bypass + SQLi',
      path: 'src/api/adminSearch.ts',
      cut: 11300,
      fixed: false,
      desc: 'AI-generated endpoints skipped role verification and interpolated user input straight into raw SQL—plus leaked a service key in client config.',
      chips: ['RBAC enforced', 'parameterized SQL', 'secret rotated + SAST'],
      before: [
        { ln: '01', cls: 'del', txt: '// src/api/adminSearch.ts — NO role check, raw SQLi' },
        { ln: '02', cls: 'del', txt: 'export async function GET(req: Request) {' },
        { ln: '03', cls: 'del', txt: '  const q = new URL(req.url).searchParams.get("q");' },
        { ln: '04', cls: 'del', txt: '  // BUG: any logged-in user can query all tenants' },
        { ln: '05', cls: 'del', txt: '  const rows = await db.raw(`SELECT * FROM users WHERE email LIKE \'%${q}%\'`);' },
        { ln: '06', cls: 'del', txt: '  return Response.json({ rows, key: process.env.NEXT_PUBLIC_ADMIN_KEY });' },
        { ln: '07', cls: 'del', txt: '}' }
      ],
      after: [
        { ln: '01', cls: 'add', txt: '// src/api/adminSearch.ts — audited & hardened' },
        { ln: '02', cls: 'add', txt: 'export async function GET(req: Request) {' },
        { ln: '03', cls: 'add', txt: '  await requireRole(req, "admin");' },
        { ln: '04', cls: 'add', txt: '  const q = SearchSchema.parse(new URL(req.url).searchParams.get("q"));' },
        { ln: '05', cls: 'add', txt: '  const rows = await db.select(safeUserCols).from(users).where(ilike(users.email, `%${q}%`));' },
        { ln: '06', cls: 'add', txt: '  return Response.json({ rows });' },
        { ln: '07', cls: 'add', txt: '}' }
      ]
    },
    {
      id: 'dates',
      title: '14 duplicated date formatters',
      short: 'date-formatters (×14)',
      path: 'src/utils/date*.ts',
      cut: 18400,
      fixed: false,
      desc: 'Each new feature generated a fresh date helper—14 incompatible copies with different timezone bugs.',
      chips: ['14 files → 1 module', '0 timezone bugs', 'verified via QA #08'],
      before: [
        { ln: '01', cls: 'del', txt: '// src/utils/formatDateV3Final.ts (copy 11 of 14)' },
        { ln: '02', cls: 'del', txt: 'export function formatDateSafe(d: any, tz?: string) {' },
        { ln: '03', cls: 'del', txt: '  if (!d) return "N/A";' },
        { ln: '04', cls: 'del', txt: '  const dt = typeof d === "string" ? new Date(d + "Z") : d;' },
        { ln: '05', cls: 'del', txt: '  return `${dt.getMonth()+1}/${dt.getDate()}/${dt.getFullYear()}`;' },
        { ln: '06', cls: 'del', txt: '}' },
        { ln: '07', cls: 'note', txt: '// ... plus 13 more copies across /components and /api ...' }
      ],
      after: [
        { ln: '01', cls: 'add', txt: '// src/lib/date.ts — single source of truth' },
        { ln: '02', cls: 'add', txt: 'const fmt = new Intl.DateTimeFormat("en-US", {' },
        { ln: '03', cls: 'add', txt: '  dateStyle: "medium", timeZone: "UTC"' },
        { ln: '04', cls: 'add', txt: '});' },
        { ln: '05', cls: 'add', txt: 'export const formatDate = (d: Date | string) => fmt.format(new Date(d));' }
      ]
    },
    {
      id: 'framework',
      title: 'hand-rolled state framework',
      short: 'custom-mini-redux.ts',
      path: 'src/lib/customStore.ts',
      cut: 21200,
      fixed: false,
      desc: '21,200 lines of custom event-bus and caching boilerplate that leaks memory on route changes.',
      chips: ['replaced with standard lib', 'memory leak fixed', 'readable in 2 min'],
      before: [
        { ln: '01', cls: 'del', txt: '// src/lib/customMiniRedux.ts (4,890 lines)' },
        { ln: '02', cls: 'del', txt: 'class GlobalMegaBus extends EventTarget {' },
        { ln: '03', cls: 'del', txt: '  private _cache = new Map<string, any>();' },
        { ln: '04', cls: 'del', txt: '  dispatchSyncOrAsync(type: string, payload: unknown) {' },
        { ln: '05', cls: 'del', txt: '    window.__APP_STATE_BACKUP__ = JSON.stringify(this._cache);' },
        { ln: '06', cls: 'del', txt: '  }' },
        { ln: '07', cls: 'del', txt: '}' }
      ],
      after: [
        { ln: '01', cls: 'add', txt: '// src/store/session.ts — clean standard store' },
        { ln: '02', cls: 'add', txt: 'import { create } from "zustand";' },
        { ln: '03', cls: 'add', txt: 'export const useSession = create<SessionState>((set) => ({' },
        { ln: '04', cls: 'add', txt: '  user: null, setUser: (user) => set({ user }), clear: () => set({ user: null })' },
        { ln: '05', cls: 'add', txt: '}));' }
      ]
    },
    {
      id: 'api',
      title: 'copy-pasted API clients & N+1 loops',
      short: 'fetch-wrappers (×27)',
      path: 'src/api/*.ts',
      cut: 14900,
      fixed: false,
      desc: '27 endpoints re-implemented auth headers, retries, and N+1 loops. Fixing one token bug meant editing 27 files.',
      chips: ['27 wrappers → 1 client', 'N+1 eliminated', 'typed errors'],
      before: [
        { ln: '01', cls: 'del', txt: '// src/api/fetchInvoicesCopy2.ts' },
        { ln: '02', cls: 'del', txt: 'export async function getInvoicesWithRetry(id: string) {' },
        { ln: '03', cls: 'del', txt: '  for (let i = 0; i < 3; i++) {' },
        { ln: '04', cls: 'del', txt: '    const token = localStorage.getItem("tok") || "";' },
        { ln: '05', cls: 'del', txt: '    const res = await fetch(`/api/inv/${id}`, { headers: { Authorization: token } });' },
        { ln: '06', cls: 'del', txt: '    if (res.ok) return await res.json();' },
        { ln: '07', cls: 'del', txt: '  }' },
        { ln: '08', cls: 'del', txt: '}' }
      ],
      after: [
        { ln: '01', cls: 'add', txt: '// src/api/client.ts — shared typed transport' },
        { ln: '02', cls: 'add', txt: 'export async function api<T>(path: string, init?: RequestInit): Promise<T> {' },
        { ln: '03', cls: 'add', txt: '  const res = await fetchWithAuth(path, init);' },
        { ln: '04', cls: 'add', txt: '  if (!res.ok) throw new ApiError(res.status, await res.text());' },
        { ln: '05', cls: 'add', txt: '  return res.json() as Promise<T>;' },
        { ln: '06', cls: 'add', txt: '}' },
        { ln: '07', cls: 'add', txt: 'export const getInvoices = (id: string) => api<Invoice[]>(`/api/inv/${id}`);' }
      ]
    }
  ];

  let activeId = findings[0].id;
  let displayedLoc = BASE_LOC;
  let locAnimFrame = 0;

  const tabsEl = $('#wb-tabs');
  const locEl = $('#wb-loc');
  const pctEl = $('#wb-pct');
  const barEl = $('#wb-bar');
  const targetEl = $('#wb-target');
  const titleEl = $('#wb-title');
  const pathEl = $('#wb-path');
  const descEl = $('#wb-desc');
  const codeEl = $('#wb-code');
  const fileLabelEl = $('#wb-file-label');
  const deltaEl = $('#wb-delta');
  const chipsEl = $('#wb-chips');
  const toggleBtn = $('#wb-toggle');
  const allBtn = $('#wb-all');

  function animateLoc(to) {
    cancelAnimationFrame(locAnimFrame);
    if (still) {
      displayedLoc = to;
      locEl.textContent = displayedLoc.toLocaleString();
      return;
    }
    const from = displayedLoc;
    const start = performance.now();
    const dur = 480;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      displayedLoc = Math.round(from + (to - from) * ease);
      locEl.textContent = displayedLoc.toLocaleString();
      if (t < 1) locAnimFrame = requestAnimationFrame(step);
    };
    locAnimFrame = requestAnimationFrame(step);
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
      ? `target hit! 100,400 → ${currentLoc.toLocaleString()} lines (-${pctCut}%)`
      : `target: 35,000 lines (-65%)`;

    allBtn.textContent = allFixed ? 'reset repo' : 'de-slop all';

    tabsEl.innerHTML = findings.map((f) => `
      <li>
        <button type="button" class="wb-item ${f.fixed ? 'is-fixed' : ''}" role="tab"
          aria-selected="${f.id === activeId}" data-wb-id="${f.id}">
          <b>${f.short}</b>
          <span class="wb-badge">${f.fixed ? 'clean' : '-' + (f.cut / 1000).toFixed(1) + 'k'}</span>
          <small>${f.path}</small>
        </button>
      </li>
    `).join('');

    const cur = findings.find((f) => f.id === activeId);
    titleEl.textContent = cur.title;
    pathEl.textContent = cur.path;
    descEl.textContent = cur.desc;

    toggleBtn.textContent = cur.fixed ? '✓ de-slopped (undo)' : 'de-slop this module';
    toggleBtn.classList.toggle('is-fixed', cur.fixed);

    fileLabelEl.textContent = cur.fixed ? 'after — senior refactor' : 'before — vibecoded sprawl';
    deltaEl.textContent = cur.fixed
      ? `-${cur.cut.toLocaleString()} lines removed`
      : `potential cut: -${cur.cut.toLocaleString()} lines`;

    const lines = cur.fixed ? cur.after : cur.before;
    codeEl.innerHTML = lines.map((l) => `
      <div class="code-line ${l.cls}"><span class="ln">${l.ln}</span><span>${l.txt.replace(/</g, '&lt;')}</span></div>
    `).join('');
    codeEl.classList.remove('flash');
    void codeEl.offsetWidth;
    codeEl.classList.add('flash');

    chipsEl.innerHTML = cur.chips.map((c) => `<span>${c}</span>`).join('');
  }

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
  });

  allBtn?.addEventListener('click', () => {
    const allFixed = findings.every((f) => f.fixed);
    findings.forEach((f) => { f.fixed = !allFixed; });
    renderWorkbench();
  });

  if (tabsEl) renderWorkbench();

  /* -------------------------------------------------------------
     2. DRAGGABLE SPRING STICKERS (inspired by dusk.bot)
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
        const dx = e.clientX - sx;
        const dy = e.clientY - sy;
        const rot = Math.max(-18, Math.min(18, dx / 10)).toFixed(1);
        el.style.transform = `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(1.08)`;
      });
      const drop = () => {
        if (id === null) return;
        id = null;
        el.classList.remove('held');
        el.style.transition = 'transform 0.6s cubic-bezier(0.3, 1.6, 0.5, 1)';
        el.style.transform = '';
      };
      el.addEventListener('pointerup', drop);
      el.addEventListener('pointercancel', drop);
    }
  }

  /* -------------------------------------------------------------
     3. "TAKE THE MOUSE" SCANNER CARD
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

  /* -------------------------------------------------------------
     4. GUARDRAILS TOGGLE SWITCHES
     ------------------------------------------------------------- */
  const guardList = $('#guard-list');
  const guardStatus = $('#guard-status');
  if (guardList && guardStatus) {
    const updateGuards = () => {
      const toggles = $$('.toggle', guardList);
      const onCount = toggles.filter((t) => t.getAttribute('aria-checked') === 'true').length;
      guardStatus.innerHTML = `<i></i>${onCount} / ${toggles.length} active`;
      guardStatus.style.background = onCount <= 1 ? '#ffe4e2' : '#e3f6ea';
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

  /* -------------------------------------------------------------
     5. EDITABLE QA NOTEBOOK
     ------------------------------------------------------------- */
  const note = $('[data-note]');
  if (note) {
    const original = note.textContent;
    note.contentEditable = 'true';
    note.setAttribute('role', 'textbox');
    note.setAttribute('aria-label', 'Editable QA checklist item');
    note.spellcheck = false;

    note.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        note.blur();
      }
    });
    note.addEventListener('input', () => {
      $('[data-note-foot]').textContent = 'edited by you · added to safety net';
    });
    note.addEventListener('blur', () => {
      if (!note.textContent.trim()) note.textContent = original;
    });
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
          await wait(34);
        }
      }, 0.8);
    }
  }

  /* -------------------------------------------------------------
     6. CHANNEL REACTION & POKEABLE PIXEL ENGINEERS
     ------------------------------------------------------------- */
  const reactBtn = $('[data-react]');
  if (reactBtn) {
    reactBtn.addEventListener('click', () => {
      const voted = reactBtn.classList.toggle('voted');
      const countEl = $('[data-count]', reactBtn);
      countEl.textContent = voted ? '4' : '3';
    });
  }

  for (const guy of $$('[data-poke]')) {
    guy.addEventListener('click', () => {
      guy.classList.remove('hop');
      void guy.offsetWidth;
      guy.classList.add('hop');
    });
  }

  // FAQ mascot reacts when you open a question
  const faqGuy = $('#faq-guy');
  const faqNote = $('#faq-note');
  const faqNotes = [
    'security + clean code, both covered',
    'counted strictly by scc, zero code golf',
    'senior engineers read every line',
    'you keep everything we ship'
  ];
  let faqIdx = 0;
  for (const det of $$('.qs details')) {
    det.addEventListener('toggle', () => {
      if (!det.open || !faqGuy) return;
      faqGuy.classList.remove('hop');
      void faqGuy.offsetWidth;
      faqGuy.classList.add('hop');
      if (faqNote) {
        faqNote.textContent = faqNotes[faqIdx % faqNotes.length];
        faqIdx++;
      }
    });
  }

  /* -------------------------------------------------------------
     7. TILTED TAPE PAUSE / RESUME
     ------------------------------------------------------------- */
  const tape = $('#tape');
  const tapePause = $('#tape-pause');
  tapePause?.addEventListener('click', () => {
    const paused = tape.classList.toggle('paused');
    tapePause.textContent = paused ? 'resume tape' : 'pause tape';
  });

  /* -------------------------------------------------------------
     8. PROPORTIONAL PAY CALCULATOR + SPRINGY SEGMENTED PILL
     ------------------------------------------------------------- */
  const slTarget = $('#sl-target');
  const slActual = $('#sl-actual');
  const lblTarget = $('#lbl-target');
  const lblActual = $('#lbl-actual');
  const calcPrice = $('#calc-price');
  const calcExplain = $('#calc-explain');
  const seg = $('[data-seg]');

  function placeSeg() {
    if (!seg) return;
    const ind = $('.seg-ind', seg);
    const active = $('[aria-pressed="true"]', seg);
    if (!ind || !active) return;
    ind.style.clipPath = `inset(${active.offsetTop}px ${seg.clientWidth - active.offsetLeft - active.offsetWidth}px ${seg.clientHeight - active.offsetTop - active.offsetHeight}px ${active.offsetLeft}px round 999px)`;
  }

  let shownPrice = 10000;
  let priceFrame = 0;
  let sliderFrame = 0;

  function setSliderFill(input) {
    const min = Number(input.min);
    const max = Number(input.max);
    const val = Number(input.value);
    const pct = ((val - min) / (max - min)) * 100;
    input.style.setProperty('--fill', `${pct.toFixed(2)}%`);
  }

  function animatePrice(to) {
    cancelAnimationFrame(priceFrame);
    if (still) {
      shownPrice = to;
      calcPrice.textContent = `$${to.toLocaleString()}`;
      return;
    }
    const from = shownPrice;
    const start = performance.now();
    const dur = 260;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      shownPrice = Math.round((from + (to - from) * ease) / 50) * 50;
      calcPrice.textContent = `$${shownPrice.toLocaleString()}`;
      if (t < 1) priceFrame = requestAnimationFrame(step);
      else {
        shownPrice = to;
        calcPrice.textContent = `$${to.toLocaleString()}`;
      }
    };
    priceFrame = requestAnimationFrame(step);
  }

  function updateCalculator(instant = false) {
    if (!slTarget || !slActual) return;
    setSliderFill(slTarget);
    setSliderFill(slActual);

    const target = Number(slTarget.value);
    const actual = Number(slActual.value);
    lblTarget.textContent = `${target}%`;
    lblActual.textContent = `${actual}%`;

    const ratio = Math.min(1, actual / target);
    const price = Math.round((ratio * 10000) / 100) * 100;
    const pctOfTarget = Math.round((actual / target) * 100);

    if (instant) {
      shownPrice = price;
      calcPrice.textContent = `$${price.toLocaleString()}`;
    } else {
      animatePrice(price);
    }

    if (actual === 0) {
      calcExplain.textContent = `0% delivered means you pay $0. we only get paid when the codebase actually shrinks.`;
    } else if (actual < target) {
      calcExplain.textContent = `promised ${target}% and delivered ${actual}%? that’s ${pctOfTarget}% of the target, so you pay $${price.toLocaleString()}.`;
    } else if (actual === target) {
      calcExplain.textContent = `we hit 100% of the committed ${target}% reduction target — full price ($10,000), zero surprises.`;
    } else {
      calcExplain.textContent = `we beat the ${target}% target with ${actual}% reduction — still capped at $10,000 flat.`;
    }
  }

  function glideSliders(toTarget, toActual) {
    cancelAnimationFrame(sliderFrame);
    if (still) {
      slTarget.value = toTarget;
      slActual.value = toActual;
      updateCalculator(true);
      return;
    }
    const fromT = Number(slTarget.value);
    const fromA = Number(slActual.value);
    const start = performance.now();
    const dur = 360;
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
      const preset = btn.dataset.preset;
      if (preset === 'miss') glideSliders(50, 20);
      if (preset === 'hit') glideSliders(50, 50);
      if (preset === 'beat') glideSliders(50, 65);
    });
  }

  slTarget?.addEventListener('input', () => { cancelAnimationFrame(sliderFrame); updateCalculator(false); });
  slActual?.addEventListener('input', () => { cancelAnimationFrame(sliderFrame); updateCalculator(false); });
  updateCalculator(true);

  /* -------------------------------------------------------------
     9. COPY EMAIL BUTTON
     ------------------------------------------------------------- */
  for (const b of $$('[data-copy]')) {
    b.addEventListener('click', async () => {
      const label = b.dataset.label || (b.dataset.label = b.textContent);
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        b.textContent = `copied ${b.dataset.copy}`;
      } catch {
        b.textContent = b.dataset.copy;
      }
      setTimeout(() => { b.textContent = label; }, 1800);
    });
  }

  /* -------------------------------------------------------------
     10. SPRING-ANIMATED DASHED SVG POINTER ARROW TO CLOSING CTA
         (signature dusk.bot flourish)
     ------------------------------------------------------------- */
  const cta = $('.end .btn.dark');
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

    const REACH = 680, K = 0.14, DAMP = 0.7;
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
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const inside = mx >= r.left - 8 && mx <= r.right + 8 && my >= r.top - 8 && my <= r.bottom + 8;
      const d = Math.hypot(mx - cx, my - cy);
      const edge = Math.hypot(Math.max(r.left - mx, 0, mx - r.right), Math.max(r.top - my, 0, my - r.bottom));
      const want = (mx < 0 || inside || r.bottom < 0 || r.top > innerHeight)
        ? 0
        : Math.max(0, Math.min(1, (REACH - d) / 220, (edge - 36) / 150));

      const side = mx < cx && cx - mx - r.width / 2 > Math.abs(my - cy) * 0.8;
      const dir = side ? [mx < cx ? 1 : -1, 0] : [0, my < cy ? 1 : -1];
      const ex = side ? (mx < cx ? r.left - 12 : r.right + 12) : Math.min(Math.max(mx, r.left + 24), r.right - 24);
      const ey = side ? cy : (my < cy ? r.top - 10 : r.bottom + 10);
      const span = Math.hypot(ex - mx, ey - my);
      const reachIn = Math.min(Math.max(span * 0.42, 36), 220);

      const ax = mx + (ex - mx) * 0.42;
      const ay = my + Math.min(span * 0.28, 130) * (ey >= my ? 0.4 : 1);
      const bx = ex - dir[0] * reachIn;
      const by = ey - dir[1] * reachIn;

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
      const wing = (sg) => [
        E.x - h * (ux * Math.cos(w) + sg * uy * Math.sin(w)),
        E.y - h * (uy * Math.cos(w) - sg * ux * Math.sin(w))
      ];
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
     11. HERO INTERACTIVE TABBED CLI COMMAND BAR (Hermes-inspired)
     ------------------------------------------------------------- */
  const cliBar = $('#cli-bar');
  if (cliBar) {
    const cliData = {
      scc: {
        cmd: 'scc --no-cocomo --exclude-dir node_modules .',
        out: [
          'analyzing 412 files (non-blank, non-comment)...',
          '<span class="warn">⚠ TypeScript: 100,400 lines (14× duplicated utils found)</span>',
          '<span class="ok">✓ slopfix target: 34,600 lines (-65.5%) · 1 week · $10,000 max</span>'
        ]
      },
      sec: {
        cmd: 'slopfix-audit --security --auth --secrets .',
        out: [
          'scanning routes, SQL queries, env files & dependencies...',
          '<span class="bad">✗ CRITICAL: auth bypass in src/api/adminSearch.ts + raw SQLi</span>',
          '<span class="warn">⚠ HIGH: 2 hardcoded keys in client bundle · 4 CVE deps</span>',
          '<span class="ok">✓ all findings patched + SAST CI gate added in week 1</span>'
        ]
      },
      ci: {
        cmd: 'cat CLAUDE.md && gh workflow list --repo ./app',
        out: [
          '<span class="ok">✓ CLAUDE.md: canonical modules & auth rules mapped</span>',
          '<span class="ok">✓ CI: scc-budget.yml · sast-secrets.yml · knip-deadcode.yml</span>',
          'guardrails active — slop & regressions blocked on every PR.'
        ]
      }
    };

    let activeCli = 'scc';
    let runToken = 0;
    const cmdEl = $('#cli-cmd');
    const outEl = $('#cli-out');
    const copyEl = $('#cli-copy');
    const runEl = $('#cli-run');

    cliBar.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-cli]');
      if (!tab) return;
      activeCli = tab.dataset.cli;
      $$('[data-cli]', cliBar).forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      cmdEl.textContent = cliData[activeCli].cmd;
      outEl.classList.remove('open');
      outEl.innerHTML = '';
    });

    copyEl?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(cliData[activeCli].cmd);
        copyEl.textContent = 'copied';
      } catch {
        copyEl.textContent = 'copied';
      }
      setTimeout(() => { copyEl.textContent = 'copy'; }, 1400);
    });

    runEl?.addEventListener('click', async () => {
      const token = ++runToken;
      const lines = cliData[activeCli].out;
      outEl.classList.add('open');
      outEl.innerHTML = '';
      for (const line of lines) {
        if (token !== runToken) return;
        outEl.innerHTML += (outEl.innerHTML ? '\n' : '') + line;
        if (!still) await wait(210);
      }
    });
  }

  /* -------------------------------------------------------------
     12. INTERACTIVE FILTERABLE AUDIT MATRIX
     ------------------------------------------------------------- */
  const matrix = $('#matrix');
  if (matrix) {
    const rows = $$('tbody tr', matrix);
    const countEl = $('#matrix-count');
    matrix.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      const f = btn.dataset.filter;
      $$('[data-filter]', matrix).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      let shown = 0;
      for (const r of rows) {
        const match = f === 'all' || r.dataset.cat === f;
        r.hidden = !match;
        if (match) shown++;
      }
      countEl.textContent = `showing ${shown} of ${rows.length} checks`;
    });
  }

  /* -------------------------------------------------------------
     13. SUBTLE PIXEL CURSOR TRAIL & CLICK BURST (Hermes-inspired,
         light-mode pastel palette, auto-idles when pointer stops)
     ------------------------------------------------------------- */
  const canvas = $('#cursor-canvas');
  if (canvas && fine && !still) {
    const ctx = canvas.getContext('2d');
    const colors = ['#2f7bf2', '#fb7c01', '#10a760', '#8d5cf0', '#ff5c9d'];
    const particles = [];
    let raf = 0;
    let lastX = -999, lastY = -999;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(innerWidth * dpr);
      canvas.height = Math.floor(innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener('resize', resize, { passive: true });

    const spawn = (x, y, burst = false) => {
      const n = burst ? 7 : 1;
      for (let i = 0; i < n; i++) {
        const angle = burst ? (Math.PI * 2 * i) / n + Math.random() * 0.4 : Math.random() * Math.PI * 2;
        const speed = burst ? 1.4 + Math.random() * 1.8 : 0.25 + Math.random() * 0.45;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (burst ? 0.5 : 0.2),
          size: burst ? 5 : 4,
          life: 1,
          decay: burst ? 0.032 : 0.045,
          color: colors[(Math.random() * colors.length) | 0]
        });
      }
      if (!raf) raf = requestAnimationFrame(loop);
    };

    const loop = () => {
      raf = 0;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.life * 0.65;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;
      if (particles.length) raf = requestAnimationFrame(loop);
    };

    addEventListener('pointermove', (e) => {
      if (Math.hypot(e.clientX - lastX, e.clientY - lastY) < 22) return;
      lastX = e.clientX;
      lastY = e.clientY;
      spawn(e.clientX, e.clientY, false);
    }, { passive: true });

    addEventListener('pointerdown', (e) => {
      spawn(e.clientX, e.clientY, true);
    }, { passive: true });
  }

  /* -------------------------------------------------------------
     14. SCROLL REVEAL, SECTION CHOREOGRAPHY & SUBTLE PARALLAX
     ------------------------------------------------------------- */
  const revealEls = $$('[data-reveal]');
  if (revealEls.length) {
    if (still || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('in'));
    } else {
      const io = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        }
      }, { threshold: 0.12 });
      revealEls.forEach((el) => io.observe(el));
    }
  }

  // Choreographed entrance for Live Audit (#workbench), What We Do (#what), How (#how), Team (#team)
  const choreoTargets = $$('.hero-stage, .what-sec, .px-how, .team-sec');
  if (still || !('IntersectionObserver' in window)) {
    choreoTargets.forEach((el) => el.classList.add('is-in'));
  } else {
    for (const sec of choreoTargets) {
      once(sec, () => {
        sec.classList.add('is-in');

        // On-theme live micro-animations when entering "What We Do"
        if (sec.id === 'what') {
          // 1) Guardrails cascade-flip ON one by one
          const gList = $('#guard-list');
          const gStatus = $('#guard-status');
          if (gList && gStatus) {
            const toggles = $$('.toggle', gList);
            toggles.forEach((t) => {
              t.setAttribute('aria-checked', 'false');
              t.closest('li').classList.add('is-off');
            });
            gStatus.innerHTML = `<i></i>0 / ${toggles.length} active`;
            toggles.forEach((t, idx) => {
              setTimeout(() => {
                t.setAttribute('aria-checked', 'true');
                t.closest('li').classList.remove('is-off');
                const onCount = toggles.filter((x) => x.getAttribute('aria-checked') === 'true').length;
                gStatus.innerHTML = `<i></i>${onCount} / ${toggles.length} active`;
                gStatus.style.background = '#e3f6ea';
                gStatus.style.color = '#0d7a43';
              }, 380 + idx * 140);
            });
          }

          // 2) Auditor pointer auto-glides across the 3 flagged files once
          const sv = $('[data-play="scan"]');
          if (sv) {
            const ptr = $('.ptr', sv);
            const rows = $$('.scan-list li', sv);
            const takeBtn = $('[data-take]', sv);
            const glideTo = (row) => {
              if (takeBtn.getAttribute('aria-pressed') === 'true') return;
              const b = sv.getBoundingClientRect();
              const r = row.getBoundingClientRect();
              ptr.style.transform = `translate(${r.left - b.left + r.width * 0.58}px, ${r.top - b.top + r.height * 0.5}px)`;
              rows.forEach((x) => x.classList.toggle('hot', x === row));
            };
            (async () => {
              await wait(450);
              if (takeBtn.getAttribute('aria-pressed') === 'true') return;
              ptr.classList.add('on', 'glide');
              for (const idx of [0, 1, 2, 0]) {
                if (takeBtn.getAttribute('aria-pressed') === 'true') break;
                glideTo(rows[idx]);
                await wait(620);
              }
              if (takeBtn.getAttribute('aria-pressed') !== 'true') {
                ptr.classList.remove('on', 'glide');
              }
            })();
          }
        }
      }, 0.16);
    }
  }

  if (fine && !still) {
    // Subtle scroll parallax on the hero stage window
    const stageWin = $('.stage .win-wrap');
    if (stageWin) {
      let pFrame = 0;
      const onScroll = () => {
        if (pFrame) return;
        pFrame = requestAnimationFrame(() => {
          pFrame = 0;
          const r = stageWin.getBoundingClientRect();
          const prog = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
          stageWin.style.transform = `translateY(${(prog * -14).toFixed(1)}px)`;
        });
      };
      addEventListener('scroll', onScroll, { passive: true });
    }

    // Subtle pointer tilt on stepped pixel cards
    for (const card of $$('.px-card, .team-member')) {
      card.classList.add('tilt-card');
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `translateY(-4px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    }
  }
})();
