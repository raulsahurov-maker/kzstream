// Общий код виджетов KZStream: состояние + realtime-события
// Виджет сам подстраивается под рамку источника в TikTok Live Studio / OBS:
// тянете рамку — виджет масштабируется и заполняет её без пустого места.
// &s=150 в ссылке — дополнительный множитель размера.
(() => {
  const mult = (() => { const z = +new URLSearchParams(location.search).get('s'); return z >= 30 && z <= 300 ? z / 100 : 1; })();
  const demo = /[?&](demo|preview)/.test(location.search);
  function fit() {
    const el = document.querySelector('[data-fit]'); if (!el) return;
    const cur = parseFloat(el.style.zoom) || 1;
    const tr = el.style.transition; el.style.transition = 'opacity .4s, transform .4s';
    el.style.zoom = 1; const r = el.getBoundingClientRect(); const nw = r.width, nh = r.height;
    const cs = getComputedStyle(document.body), px = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight), py = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    if (!nw || !nh) { el.style.zoom = cur; return; }
    const fitK = Math.min((innerWidth - px) * 0.95 / nw, (innerHeight - py) * 0.92 / nh, 6);
    // превью в кабинете: только уменьшаем, чтобы виджет целиком помещался в окошко
    const k = demo ? Math.max(0.2, Math.min(1, fitK)) : Math.max(0.2, fitK) * mult;
    el.style.zoom = k;
  }
  addEventListener('resize', fit);
  addEventListener('load', () => {
    fit();
    const el = document.querySelector('[data-fit]');
    if (el && window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(fit)).observe(el);
    if (el && window.MutationObserver) new MutationObserver(() => requestAnimationFrame(fit)).observe(el, { childList: true, subtree: true, characterData: true });
  });
  setInterval(fit, 2000);
})();
// скорость и эффекты голосов озвучки: голос синтезируется «чистым», а темп/высоту меняет плеер
// [скорость, сохранять высоту]: false — меняется и высота (бурундук выше, великан ниже)
window.KZ_VFX = {
  _: [1.1, true],
  chipmunk: [1.5, false], anime: [1.3, false], kid: [1.3, false], giant: [0.74, false], villain: [0.84, false],
  granny: [0.86, false], rapper: [1.6, true], robot: [0.92, false],
  chipmunk_kk: [1.5, false], giant_kk: [0.74, false], kid_kk: [1.3, false],
};
window.kzVfx = (a, voice, userRate) => { const f = KZ_VFX[voice] || KZ_VFX._; try { a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = f[1]; a.playbackRate = Math.max(.5, Math.min(3, f[0] * (+userRate || 1))); } catch { } return a; };
// реклама KZStream с промокодом стримера (ТОП дня, цель сбора): 3 слайда внутри виджета —
// «KZStream — лучший донат-сервис в Казахстане» → «Промокод НИК» → «−N% скидка при активации»
window.kzAd = (() => {
  let data = null, onFn = () => false, el = null, timer = null, hideT = null, target = null;
  const SLIDE = 2700, TOTAL = SLIDE * 3 + 300;
  function css() {
    if (document.getElementById('kzAdCss')) return;
    if (!document.querySelector('link[href*="Oswald"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&display=swap'; document.head.appendChild(l); }
    const st = document.createElement('style'); st.id = 'kzAdCss';
    st.textContent = `.kzad{position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:9999;display:flex;align-items:center;justify-content:center;pointer-events:none;opacity:0;transition:opacity .45s}
.kzad.on{opacity:1}
.kzslides{position:relative;flex:none;width:18em;height:5.6em;font-size:20px;font-family:Oswald,'Arial Narrow',Arial,sans-serif;color:#fff;text-transform:uppercase;border-radius:.7em;overflow:hidden;
 background:linear-gradient(135deg,rgba(18,10,22,.95),rgba(42,12,26,.95));border:2px solid rgba(255,90,110,.75);box-shadow:0 0 24px rgba(255,59,92,.45),0 10px 30px rgba(0,0,0,.5);transform:scale(var(--k,1))}
.kzslides::after{content:"";position:absolute;inset:-30% auto -30% -40%;width:30%;transform:skewX(-20deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.18),transparent);animation:kzsh 2.7s ease-in-out infinite}
@keyframes kzsh{0%{left:-40%}60%,100%{left:130%}}
.kzs{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.12em;text-align:center;padding:0 .6em;opacity:0;transform:translateY(40%)}
.kzad.on .kzs{animation:kzsIn ${SLIDE}ms cubic-bezier(.2,1,.3,1) both}
.kzad.on .kzs:nth-child(2){animation-delay:${SLIDE}ms}.kzad.on .kzs:nth-child(3){animation-delay:${SLIDE * 2}ms;animation-fill-mode:backwards;animation-name:kzsLast}
@keyframes kzsIn{0%{opacity:0;transform:translateY(40%)}14%,86%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-40%)}}
@keyframes kzsLast{0%{opacity:0;transform:translateY(40%)}14%,100%{opacity:1;transform:none}}
.kzs .lg{display:flex;align-items:center;gap:.35em;font-weight:700;font-size:1.55em;line-height:1;letter-spacing:.02em}
.kzs .lg i{width:1.05em;height:1.05em;border-radius:.28em;background:linear-gradient(135deg,#ff3b5c,#ff7a45);display:grid;place-items:center;box-shadow:0 0 14px rgba(255,59,92,.6)}
.kzs .lg i svg{width:.55em;height:.55em}
.kzs .gr{background:linear-gradient(120deg,#ff4d6a,#ff8a4c,#ffc84a);-webkit-background-clip:text;background-clip:text;color:transparent}
.kzs small{font-size:.72em;font-weight:500;letter-spacing:.06em;color:#e9e3ef;line-height:1.15}
.kzs .cd{font-weight:700;font-size:1.6em;line-height:1;letter-spacing:.06em;padding:.12em .5em;border-radius:.25em;background:#ffc84a;color:#1b1206;box-shadow:0 0 18px rgba(255,200,74,.45);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kzs .pc{font-weight:700;font-size:2.3em;line-height:1}`;
    document.head.appendChild(st);
  }
  const esc = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function html(d) {
    d = d || data || {};
    return `<div class="kzslides">
<div class="kzs"><div class="lg"><i><svg viewBox="0 0 24 24" fill="#fff"><path d="M8 5.5v13l10.5-6.5z"/></svg></i><span class="gr">KZStream</span></div><small>лучший донат-сервис в Казахстане</small></div>
<div class="kzs"><small>промокод стримера</small><div class="cd">${esc(d.code || 'KZSTREAM')}</div></div>
<div class="kzs"><div class="pc gr">−${+d.off || 20}%</div><small>скидка при активации промокода</small></div></div>`;
  }
  function show() {
    if (!data || !onFn()) return;
    css();
    if (!el) { el = document.createElement('div'); el.className = 'kzad'; document.body.appendChild(el); }
    el.classList.remove('on'); el.innerHTML = html();
    // плашка помещается ровно внутрь виджета (цель сбора, ТОП) и масштабируется под его размер
    const t = target && document.querySelector(target), r = t && t.getBoundingClientRect();
    const R = r && r.width > 40 && r.height > 20 ? r : { left: 0, top: 0, width: innerWidth, height: innerHeight };
    Object.assign(el.style, { left: R.left + 'px', top: R.top + 'px', width: R.width + 'px', height: R.height + 'px' });
    const b = el.firstElementChild;
    el.style.setProperty('--k', Math.min(R.width * .94 / b.offsetWidth, R.height * .88 / b.offsetHeight, 2.4));
    void el.offsetWidth; el.classList.add('on');
    clearTimeout(hideT); hideT = setTimeout(() => el && el.classList.remove('on'), TOTAL);
  }
  return {
    set(d, on, sel) { data = d; onFn = on; if (sel) target = sel; if (!timer && d) timer = setInterval(show, Math.max(15, +d.every || 35) * 1000); if (!onFn() && el) el.classList.remove('on'); },
    show,
    // те же 3 слайда внутри блока (пустой ТОП): вставить html и запустить
    inline(box, d) { css(); box.innerHTML = `<div class="kzad on" style="position:relative;width:100%;height:auto;opacity:1;padding:.4em 0">${html(d)}</div>`; },
    TOTAL,
  };
})();
window.KZ = (() => {
  const token = new URLSearchParams(location.search).get('t') || '';
  const handlers = {};
  const THEMES = {
    default: ['rgba(14,15,26,.82)', '#fff', '#ff3b5c', '#ff7a45'],
    neon: ['rgba(8,4,24,.85)', '#e9e6ff', '#8b6cff', '#3ee6c4'],
    sunset: ['rgba(40,12,20,.82)', '#fff3ea', '#ff7a45', '#ffc84a'],
    mint: ['rgba(6,26,24,.82)', '#eafff9', '#3ee6c4', '#7dffb2'],
    royal: ['rgba(14,10,40,.85)', '#fff', '#5b7cff', '#c86bff'],
    mono: ['rgba(0,0,0,.8)', '#fff', '#ffffff', '#9a9a9a'],
    candy: ['rgba(40,10,36,.82)', '#fff', '#ff6bd6', '#ffb86b'],
    steppe: ['rgba(6,24,40,.85)', '#fff', '#00b3e6', '#ffd23f'],
    ice: ['rgba(230,244,255,.9)', '#0b2a44', '#2f9bff', '#6ad7ff'],
    gold: ['rgba(20,16,6,.88)', '#fff6dd', '#ffc84a', '#ff9d2e'],
  };
  function theme(name) {
    const t = THEMES[name] || THEMES.default, r = document.documentElement.style;
    r.setProperty('--w-bg', t[0]); r.setProperty('--w-fg', t[1]); r.setProperty('--w-a', t[2]); r.setProperty('--w-b', t[3]);
  }
  const on = (ev, fn) => (handlers[ev] = handlers[ev] || []).push(fn);
  const fire = (ev, d) => (handlers[ev] || []).forEach(f => f(d));
  async function start() {
    if (!token) { document.body.innerHTML = '<p style="color:#fff;font:16px sans-serif;padding:20px">Нет токена в ссылке. Скопируйте ссылку виджета из кабинета KZStream.</p>'; return; }
    // сервер мог спать, обновляться или пропал интернет — ждём и пробуем снова; «неверная ссылка» только при ответе 404
    for (let n = 0; ; n++) {
      try {
        const r = await fetch('/api/w/' + token + '/state');
        if (r.status === 404 && /json/.test(r.headers.get('content-type') || '')) { document.body.innerHTML = '<p style="color:#fff;font:16px sans-serif;padding:20px">Неверная ссылка виджета. Скопируйте новую из кабинета KZStream.</p>'; return; }
        if (r.ok) { fire('state', await r.json()); break; }
      } catch (e) { console.warn('KZ state', e); }
      await new Promise(r => setTimeout(r, Math.min(10000, 1500 + n * 1000)));
    }
    // номер последнего события: после обрыва связи сервер досылает пропущенные донаты. Хранится до закрытия источника
    const LK = 'kz_last_' + location.pathname + location.search;
    let last = ''; try { last = sessionStorage.getItem(LK) || ''; } catch { }
    let VER = null, es = null, alive = Date.now();
    const seen = e => { alive = Date.now(); if (e.lastEventId && +e.lastEventId > +last) { last = e.lastEventId; try { sessionStorage.setItem(LK, last); } catch { } } };
    const connect = () => {
      if (es) es.close();
      alive = Date.now();
      const q = window.KZ_STREAM_Q || '';
      const cur = es = new EventSource('/api/w/' + token + '/stream' + q + (last ? (q ? '&' : '?') + 'last=' + last : ''));
      ['donation', 'roulette', 'stats', 'settings', 'skip', 'media_skip', 'faceit', 'tt', 'tt_likes', 'tt_likes_cfg', 'tt_chat'].forEach(ev => cur.addEventListener(ev, e => {
        if (cur !== es || (e.lastEventId && (ev === 'donation' || ev === 'roulette') && +e.lastEventId <= +last)) return; // уже показано
        seen(e);
        try { fire(ev, JSON.parse(e.data)); } catch (x) { console.error(x); }
      }));
      cur.addEventListener('hb', seen);
      // сайт обновился → виджет сам перезагружается (не посреди показа алерта)
      cur.addEventListener('ver', e => { seen(e); const v = JSON.parse(e.data); if (VER === null) { VER = v; return; } if (v !== VER) { const go = () => (window.KZ_BUSY && window.KZ_BUSY()) ? setTimeout(go, 3000) : location.reload(); setTimeout(go, 1500 + Math.random() * 4000); } });
    };
    connect();
    // при ответе с ошибкой (сервер обновляется) браузер бросает соединение навсегда, а «тихий» обрыв не замечает — следим сами
    setInterval(() => { if (es.readyState === 2 || Date.now() - alive > 65000) connect(); }, 3000);
    // раз в 5 минут — полная синхронизация
    setInterval(() => fetch('/api/w/' + token + '/state').then(r => r.json()).then(st => fire('state', st)).catch(() => {}), 300000);
  }
  const fmt = n => Number(n || 0).toLocaleString('ru-RU').replace(/,/g, ' ') + ' ₸';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const debug = new URLSearchParams(location.search).has('preview');
  if (debug) document.documentElement.style.background = '#1a1d2b';
  return { token, on, start, theme, fmt, esc };
})();
