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
  chipmunk: [1.5, false], anime: [1.22, false], kid: [1.3, false], giant: [0.74, false], villain: [0.84, false],
  granny: [0.86, false], rapper: [1.6, true], robot: [0.92, false],
  chipmunk_kk: [1.5, false], giant_kk: [0.74, false], kid_kk: [1.3, false],
};
window.kzVfx = (a, voice, userRate) => { const f = KZ_VFX[voice] || KZ_VFX._; try { a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = f[1]; a.playbackRate = Math.max(.5, Math.min(3, f[0] * (+userRate || 1))); } catch { } return a; };
// реклама KZStream с промокодом стримера (ТОП дня, цель сбора): плашка поверх виджета на 8 сек каждые N сек
window.kzAd = (() => {
  let data = null, onFn = () => false, el = null, timer = null, hideT = null, target = null;
  function css() {
    if (document.getElementById('kzAdCss')) return;
    const st = document.createElement('style'); st.id = 'kzAdCss';
    st.textContent = `.kzad{position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:9999;display:flex;align-items:center;justify-content:center;pointer-events:none;opacity:0;transition:opacity .45s}
.kzad.on{opacity:1}
.kzad .b{flex:none;display:flex;align-items:center;gap:.7em;padding:.7em 1.1em;border-radius:.9em;font-family:'Montserrat Alternates',Montserrat,sans-serif;color:#fff;
 background:linear-gradient(135deg,rgba(20,10,22,.94),rgba(40,12,24,.94));border:2px solid rgba(255,90,110,.7);box-shadow:0 0 24px rgba(255,59,92,.45),0 10px 30px rgba(0,0,0,.5);
 font-size:20px;white-space:nowrap;transform-origin:center;transform:scale(calc(var(--k,1)*.85)) translateY(10px);transition:transform .55s cubic-bezier(.2,1.4,.4,1)}
.kzad.on .b{transform:scale(var(--k,1))}
.kzad .lg{flex:none;width:2.3em;height:2.3em;border-radius:.6em;background:linear-gradient(135deg,#ff3b5c,#ff7a45);display:grid;place-items:center;box-shadow:0 0 18px rgba(255,59,92,.6);animation:kzadP 1.6s ease-in-out infinite}
.kzad .lg svg{width:1.1em;height:1.1em}
@keyframes kzadP{50%{transform:scale(1.08)}}
.kzad .t{line-height:1.15}.kzad .t1{font-weight:900;font-size:1.1em}
.kzad .t1 span{background:linear-gradient(120deg,#ff3b5c,#ff7a45,#ffc84a);-webkit-background-clip:text;background-clip:text;color:transparent}
.kzad .t2{font-weight:700;font-size:.72em;opacity:.9;font-family:Montserrat,sans-serif}
.kzad .cd{display:inline-block;margin-top:.3em;padding:.15em .55em;border-radius:.4em;background:#ffc84a;color:#1b1206;font-weight:900;font-size:.8em;letter-spacing:.06em;white-space:nowrap}`;
    document.head.appendChild(st);
  }
  const E = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function show() {
    if (!data || !onFn()) return;
    css();
    if (!el) { el = document.createElement('div'); el.className = 'kzad'; document.body.appendChild(el); }
    el.innerHTML = `<div class="b"><div class="lg"><svg viewBox="0 0 24 24" fill="#fff"><path d="M8 5.5v13l10.5-6.5z"/></svg></div><div class="t"><div class="t1"><span>KZStream</span> — лучший донат-сервис в Казахстане</div><div class="t2">Донаты через Kaspi прямо в эфир · kzstream.online</div><div class="cd" style="margin-top:.3em">ПРОМОКОД ${E(data.code)} · −${+data.off || 20}%</div></div></div>`;
    // плашка помещается ровно внутрь виджета (цель сбора, ТОП) и масштабируется под его размер
    const t = target && document.querySelector(target), r = t && t.getBoundingClientRect();
    const R = r && r.width > 40 && r.height > 20 ? r : { left: 0, top: 0, width: innerWidth, height: innerHeight };
    Object.assign(el.style, { left: R.left + 'px', top: R.top + 'px', width: R.width + 'px', height: R.height + 'px' });
    const b = el.firstElementChild, wide = R.width / R.height > 3.2;
    b.querySelector('.t').style.display = wide ? 'flex' : ''; b.querySelector('.t').style.alignItems = 'center'; b.querySelector('.t').style.gap = wide ? '.8em' : '';
    if (wide) b.querySelector('.t2').style.display = 'none'; else { b.style.whiteSpace = 'normal'; b.style.width = '17em'; }
    el.style.setProperty('--k', Math.min(R.width * .96 / b.offsetWidth, R.height * .9 / b.offsetHeight, 2.2));
    requestAnimationFrame(() => el.classList.add('on'));
    clearTimeout(hideT); hideT = setTimeout(() => el && el.classList.remove('on'), 8000);
  }
  return {
    set(d, on, sel) { data = d; onFn = on; if (sel) target = sel; if (!timer && d) timer = setInterval(show, Math.max(15, +d.every || 35) * 1000); if (!onFn() && el) el.classList.remove('on'); },
    show,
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
    try {
      const st = await fetch('/api/w/' + token + '/state').then(r => { if (!r.ok) throw 0; return r.json(); });
      fire('state', st);
    } catch { document.body.innerHTML = '<p style="color:#fff;font:16px sans-serif;padding:20px">Неверная ссылка виджета. Скопируйте новую из кабинета KZStream.</p>'; return; }
    const es = new EventSource('/api/w/' + token + '/stream' + (window.KZ_STREAM_Q || ''));
    ['donation', 'roulette', 'stats', 'settings', 'skip', 'media_skip', 'faceit', 'tt', 'tt_likes', 'tt_likes_cfg', 'tt_chat'].forEach(ev => es.addEventListener(ev, e => fire(ev, JSON.parse(e.data))));
    // сайт обновился → виджет сам перезагружается (не посреди показа алерта)
    let VER = null;
    es.addEventListener('ver', e => { const v = JSON.parse(e.data); if (VER === null) { VER = v; return; } if (v !== VER) { const go = () => (window.KZ_BUSY && window.KZ_BUSY()) ? setTimeout(go, 3000) : location.reload(); setTimeout(go, 1500 + Math.random() * 4000); } });
    es.onerror = () => {}; // EventSource переподключается сам
    // раз в 5 минут — полная синхронизация
    setInterval(() => fetch('/api/w/' + token + '/state').then(r => r.json()).then(st => fire('state', st)).catch(() => {}), 300000);
  }
  const fmt = n => Number(n || 0).toLocaleString('ru-RU').replace(/,/g, ' ') + ' ₸';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const debug = new URLSearchParams(location.search).has('preview');
  if (debug) document.documentElement.style.background = '#1a1d2b';
  return { token, on, start, theme, fmt, esc };
})();
