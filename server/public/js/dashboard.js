(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const fmt = n => Number(n || 0).toLocaleString('ru-RU').replace(/,/g, ' ') + ' ₸';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const time = t => t ? new Date(t).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
let ME = null, FILES = [];
const THEME_COLORS = { default: ['rgba(14,15,26,.9)', '#fff', '#ff3b5c', '#ff7a45', 'Классика'], neon: ['rgba(8,4,24,.9)', '#e9e6ff', '#8b6cff', '#3ee6c4', 'Неон'], sunset: ['rgba(40,12,20,.9)', '#fff3ea', '#ff7a45', '#ffc84a', 'Закат'], mint: ['rgba(6,26,24,.9)', '#eafff9', '#3ee6c4', '#7dffb2', 'Мята'], royal: ['rgba(14,10,40,.9)', '#fff', '#5b7cff', '#c86bff', 'Роял'], mono: ['rgba(0,0,0,.9)', '#fff', '#ffffff', '#9a9a9a', 'Моно'], candy: ['rgba(40,10,36,.9)', '#fff', '#ff6bd6', '#ffb86b', 'Конфета'], steppe: ['rgba(6,24,40,.9)', '#fff', '#00b3e6', '#ffd23f', 'Степь'], ice: ['rgba(230,244,255,.95)', '#0b2a44', '#2f9bff', '#6ad7ff', 'Лёд'], gold: ['rgba(20,16,6,.92)', '#fff6dd', '#ffc84a', '#ff9d2e', 'Золото'] };
// ---------- конструктор ТОПа ----------
const TOP_DESIGNS = [
  { id: 'brasil', name: 'Brasil 🇧🇷', desc: 'Флаги у донатеров: 🇰🇿 1 место, 🇱🇻 2 место, 🇧🇷 с 3-го. Можно поставить свой фон и картинку снизу' },
  { id: 'royal', name: 'Royal ✨', desc: 'Синяя шапка, золото-серебро-бронза, бегущие блики', pv: `<div class="pv" style="background:transparent;padding:0;gap:3px;font-family:Oswald,sans-serif;text-transform:uppercase"><b style="background:linear-gradient(180deg,#5fa8ff,#1d55b8);color:#fff;border-radius:4px;border:1px solid #8cc2ff">ТОП ДНЯ</b><i style="background:linear-gradient(180deg,#e9cf5a,#7e6410);color:#fff;border-radius:3px">БАХА А. <em style="color:#fff7b0">15 000₸</em></i><i style="background:linear-gradient(180deg,#5a6b96,#18223f);color:#fff;border-radius:3px">САЯТ Б. <em style="color:#ffe45a">7 003₸</em></i><i style="background:linear-gradient(180deg,#f08a3a,#6e2f08);color:#fff;border-radius:3px">НУРЛАН Х. <em style="color:#ffe45a">5 000₸</em></i></div>` },
  { id: 'volt', name: 'Volt ⚡', desc: 'Неоновый жёлтый заголовок, лидер светится', pv: `<div class="pv" style="background:transparent;padding:0;gap:3px;font-family:Oswald,sans-serif;text-transform:uppercase"><b style="background:none;color:#f6ff3c;text-shadow:0 0 6px rgba(240,255,60,.8)">ТОП ДНЯ</b><i style="background:linear-gradient(180deg,#8a7a22,#4a3f0c);border:1px solid #f2ff4a;color:#fff;box-shadow:0 0 8px rgba(240,255,60,.6)">БАХА А. <em style="color:#eaff3a">15 000₸</em></i><i style="background:linear-gradient(180deg,#9aa1ab,#4a4f57);color:#fff">САЯТ Б. <em style="color:#eaff3a">7 003₸</em></i><i style="background:linear-gradient(180deg,#7a5532,#3a2412);color:#fff">НУРЛАН Х. <em style="color:#eaff3a">5 000₸</em></i></div>` },
  { id: 'pixel', name: 'Pixel 🎮', desc: 'Оранжевая шапка, цветные плашки с пикселями', pv: `<div class="pv" style="background:transparent;padding:0;gap:3px;font-family:Oswald,sans-serif;text-transform:uppercase"><b style="background:linear-gradient(112deg,#d9d9d9 0 16%,transparent 16%),linear-gradient(90deg,#f39a1e,#9a4a0c);color:#fff;border-radius:4px">ТОП ДНЯ</b><i style="background:linear-gradient(180deg,#a8850f,#5a4506);color:#ffcf3a;border-left:3px solid #ffcf3a">БАХА А. <em>15 000₸</em></i><i style="background:linear-gradient(180deg,#86131f,#43070d);color:#ff5d6a;border-left:3px solid #ff5d6a">САЯТ Б. <em>7 003₸</em></i><i style="background:linear-gradient(180deg,#5a1fa6,#2a0b57);color:#c58bff;border-left:3px solid #c58bff">НУРЛАН Х. <em>5 000₸</em></i></div>` },
  { id: 'xmas', name: '🎄 Новый год', desc: 'Камин и ёлка, гирлянда, снег', pv: `<div class="pv" style="background:linear-gradient(180deg,rgba(20,8,6,.3),rgba(20,8,6,.6)),url(/img/top/xmas.jpg) center/cover;border:1.5px solid #c9a24a;padding:0 6px 6px"><b style="display:block;margin:0 -6px 5px;padding:4px;background:#b3121f;color:#fff;font:400 10px Pacifico,cursive;text-align:center;border-bottom:2px solid #e8c56a">Топ донатеров</b><i style="display:block;height:9px;margin-bottom:3px;border-radius:4px;border:1px solid #fff;background:repeating-linear-gradient(135deg,#be1420 0 5px,#960a16 5px 10px)"></i><i style="display:block;height:9px;border-radius:4px;border:1px solid #fff;background:repeating-linear-gradient(135deg,#be1420 0 5px,#960a16 5px 10px)"></i></div>` },
  { id: 'newyear', name: 'New Year ❄️', desc: 'Падающий снег, шапка из снега', pv: `<div class="pv" style="background:radial-gradient(circle at 20% 30%,#fff 0 1px,transparent 2px),radial-gradient(circle at 70% 60%,#fff 0 1px,transparent 2px),radial-gradient(circle at 40% 85%,#fff 0 1px,transparent 2px),linear-gradient(180deg,#0a1630,#040a1a);background-size:37px 41px,53px 47px,61px 59px,100% 100%;padding:0 6px 6px;gap:4px"><b style="margin:0 -6px 2px;background:url(/w/ny/snow.jpg) center/cover;color:#123a73;text-shadow:0 0 6px #fff;font-weight:900;letter-spacing:.06em">ТОП ДНЯ</b><i style="background:rgba(120,90,20,.55);border:1px solid #ffe9a6;border-radius:6px;color:#fff">Әлихан <span style="color:#ffe48a">15 000 ₸</span></i><i style="background:rgba(30,62,120,.6);border:1px solid #e6f2ff;border-radius:6px;color:#fff">Dias <span style="color:#cfe9ff">8 500 ₸</span></i></div>` },
  { id: 'legend', name: "LEGEND'S", desc: 'Чёрные плашки, золотой лидер, жёлтые суммы', pv: `<div class="pv" style="background:transparent;padding:0;gap:3px;font-family:Oswald,sans-serif;text-transform:uppercase"><b style="background:linear-gradient(180deg,#16171c,#07080b);border:1.5px solid #b88a2a;border-radius:5px;color:#ffcf3a;text-shadow:0 0 6px rgba(255,190,40,.7);letter-spacing:.1em;text-align:center">ТОП ДНЯ</b><i style="background:linear-gradient(180deg,#ffe27a,#f6c02c 50%,#d99a10);border:1px solid #fff0b0;border-radius:4px;color:#16110a">Әлихан <span>15 000 ₸</span></i><i style="background:linear-gradient(180deg,#1a1b21,#090a0d);border:1px solid rgba(255,255,255,.14);border-radius:4px;color:#fff">Dias_kz <span style="color:#ffcf3a">8 500 ₸</span></i><i style="background:linear-gradient(180deg,#1a1b21,#090a0d);border:1px solid rgba(255,255,255,.14);border-radius:4px;color:#fff">Айгерім <span style="color:#ffcf3a">5 000 ₸</span></i></div>` },
  { id: 'cs2', name: 'CS2 · FACEIT', desc: 'Топ-1 = 10 лвл, топ-2 = 9…', pv: `<div class="pv" style="background:linear-gradient(115deg,#1b1d22 0 55%,#2a1c0c 55%);border:1.5px solid #ff8a00;padding:0 6px 6px"><b style="background:linear-gradient(115deg,transparent 0 70%,#fff 70% 72%,transparent 72%),linear-gradient(115deg,#d9d9db 0 40%,#ff8a00 55%);color:#14100a;font-style:italic;text-align:left;padding-left:8px;margin:0 -6px 4px;clip-path:polygon(0 0,100% 0,calc(100% - 8px) 100%,0 100%)">ТОП ДНЯ</b><i style="background:rgba(120,20,0,.85);border-left:3px solid #fe1f00;color:#fff;text-transform:uppercase"><svg viewBox="0 0 40 40" width="13" height="13" style="vertical-align:-2px;margin-right:3px"><circle cx="20" cy="20" r="19" fill="#1a1a1a"/><circle cx="20" cy="20" r="15" fill="none" stroke="#fe1f00" stroke-width="5" stroke-dasharray="70.7 999" transform="rotate(135 20 20)"/><text x="20" y="27" text-anchor="middle" font-weight="700" font-size="18" fill="#fe1f00">10</text></svg>Әлихан <span style="color:#ff5a3c">15 000 ₸</span></i><i style="background:rgba(40,42,48,.95);border-left:3px solid #ff8a00;color:#eee;text-transform:uppercase"><svg viewBox="0 0 40 40" width="13" height="13" style="vertical-align:-2px;margin-right:3px"><circle cx="20" cy="20" r="19" fill="#1a1a1a"/><circle cx="20" cy="20" r="15" fill="none" stroke="#ff6309" stroke-width="5" stroke-dasharray="63.6 999" transform="rotate(135 20 20)"/><text x="20" y="27" text-anchor="middle" font-weight="700" font-size="18" fill="#ff6309">9</text></svg>Dias <span style="color:#ffb100">8 500 ₸</span></i></div>` },
  { id: 'fire', name: 'Камин 🔥', desc: 'Живой огонь, искры', pv: `<div class="pv" style="background:linear-gradient(rgba(30,10,4,.9),rgba(30,10,4,.9)),repeating-linear-gradient(0deg,#5a2a18 0 8px,#2a120a 8px 9px);border:2px solid #6b3a22;position:relative;overflow:hidden"><b style="background:linear-gradient(#7a4524,#4a2512);color:#ffe2a8;border-radius:3px;font-size:10px;text-shadow:0 0 6px #ff9a2a;display:flex;align-items:center;justify-content:center;gap:4px"><img src="/img/top/flame.png" style="height:16px;margin:-4px 0">ТОП ДНЯ<img src="/img/top/flame.png" style="height:16px;margin:-4px 0"></b><i style="background:rgba(150,60,10,.9);border:1px solid #ffb547;box-shadow:0 0 6px #ff8a1f;color:#fff3c4;border-radius:4px"><img src="/img/top/crown.png" style="height:10px;vertical-align:-1px"> Әлихан <span style="color:#ffb547">15 000 ₸</span></i><i style="background:rgba(60,24,10,.85);border:1px solid rgba(255,140,50,.35);color:#ffe9c7;border-radius:4px">Dias <span style="color:#ffb547">8 500 ₸</span></i><u style="display:block;height:14px;margin:4px -8px -8px;background:radial-gradient(40% 100% at 50% 100%,#ffd23f,#ff6a1a 50%,transparent 75%),#1a0703;animation:pvf 1s ease-in-out infinite alternate"></u></div>` },
  { id: 'vice', name: 'Vice City (GTA 6)', desc: 'Неоновый закат, пальмы', pv: `<div class="pv" style="background:linear-gradient(#2a0a4a,#8b1d8f 55%,#ff6a6a 85%,#ffb35c);border:1.5px solid #ff7ac8"><b style="font-family:Oswald,sans-serif;font-style:italic;background:linear-gradient(#fff7a8,#ffc23a 50%,#ff3ea5);-webkit-background-clip:text;background-clip:text;color:transparent;font-size:11px;filter:drop-shadow(0 1px 0 #ff3ea5)">ТОП ДНЯ</b><i style="background:rgba(60,14,60,.7);border:1px solid #ffd23f;box-shadow:0 0 5px #ffd23f;color:#ffd23f;border-radius:4px;font-style:italic">👑 ӘЛИХАН <span>15 000 ₸</span></i><i style="background:rgba(34,8,58,.7);border:1px solid #3ee8ff;box-shadow:0 0 5px #3ee8ff;color:#ff9be0;border-radius:4px;font-style:italic">DIAS_KZ <span style="color:#fff">8 500 ₸</span></i></div>` },
  { id: 'classic', name: 'Классика KZStream', desc: 'Гифка + карточка с именем', free: true, pv: `<div style="padding:6px 10px;border-radius:8px;border:1.5px solid #ff3b5c;background:#0e0f1a;font:800 9px Montserrat Alternates;color:#fff">Али А. — <span style="color:#ff7a45">1 000 ₸</span></div>` },
  { id: 'glassneon', name: 'Cyberpunk Glass', desc: 'Неон и стекло', pv: `<div class="pv" style="background:#0d101b;border:1px solid rgba(236,72,153,.45)"><b style="background:linear-gradient(90deg,#ec4899,#8b5cf6,#06b6d4);color:#fff;border-radius:4px">ТОП ДНЯ</b><i style="background:linear-gradient(90deg,#ec4899,#8b5cf6);color:#fff;border-radius:4px">Әлихан <span>15 000 ₸</span></i><i style="background:rgba(255,255,255,.05);border:1px solid rgba(6,182,212,.35);color:#38bdf8;border-radius:4px">Dias <span>8 500 ₸</span></i></div>` },
  { id: 'esports', name: 'Esports Elite', desc: 'Острые углы', pv: `<div class="pv" style="background:#0a0a0c;border-left:3px solid #facc15;border-radius:0;clip-path:polygon(0 0,calc(100% - 9px) 0,100% 9px,100% 100%,0 100%)"><b style="background:#facc15;color:#000">ТОП ДНЯ</b><i style="background:linear-gradient(90deg,#facc15,#eab308);color:#000">Әлихан <span>15 000 ₸</span></i><i style="background:#18181b;border-left:2px solid #3f3f46;color:#f4f4f5">Dias <span>8 500 ₸</span></i></div>` },
  { id: 'darkgold', name: 'Dark & Gold', desc: 'Премиум золото', pv: `<div class="pv" style="background:#121214;border:1px solid rgba(212,175,55,.45)"><b style="background:linear-gradient(135deg,#bf953f,#fcf6ba,#b38728);color:#121214;border-radius:4px">ТОП ДНЯ</b><i style="background:linear-gradient(135deg,#d4af37,#fff2b2,#aa771c);color:#121214;border-radius:4px">Әлихан <span>15 000 ₸</span></i><i style="background:rgba(255,255,255,.04);border:1px solid rgba(212,175,55,.25);color:#e4e4e7;border-radius:4px">Dias <span>8 500 ₸</span></i></div>` },
  { id: 'hud', name: 'Futuristic HUD', desc: 'Игровой интерфейс', pv: `<div class="pv" style="background:#061818;border:2px solid #10b981"><b style="background:rgba(16,185,129,.15);border:1px solid #10b981;color:#10b981;border-radius:3px">ТОП ДНЯ</b><i style="background:rgba(16,185,129,.3);border:1px solid #34d399;color:#6ee7b7;border-radius:3px">Әлихан <span>15 000 ₸</span></i><i style="border:1px solid rgba(16,185,129,.35);color:#a7f3d0;border-radius:3px">Dias <span>8 500 ₸</span></i></div>` },
];
const TOP_FREE_D = ['brasil', 'classic', 'pixel', 'xmas', 'newyear', 'legend', 'cs2', 'fire', 'vice', 'glassneon', 'esports', 'darkgold', 'hud'];
const TOP_FONTS = [['manrope', 'Onest'], ['montserrat', 'Montserrat'], ['unbounded', 'Montserrat Alternates'], ['oswald', 'OSWALD'], ['rubik', 'Rubik'], ['inter', 'Inter']];
const FONT_CSS = { manrope: 'Onest', montserrat: 'Montserrat', unbounded: 'Montserrat Alternates', oswald: 'Oswald', rubik: 'Rubik', inter: 'Inter' };
let TOPSEL = { style: 'classic', font: 'manrope' };
function topPickers() {
  const locked = !ME.plan.shop;
  $('#t_styles').innerHTML = TOP_DESIGNS.map(d => `<div class="dz ${TOPSEL.style === d.id ? 'on' : ''} ${locked && !TOP_FREE_D.includes(d.id) ? 'locked' : ''}" data-s="${d.id}"><div class="pv pvimg"><img src="/img/top/pv/${d.id}.webp?v=5" alt="" loading="lazy"></div><div class="nm">${d.name} ${TOP_FREE_D.includes(d.id) ? '<i class="tfree">Бесплатно</i>' : '<i class="tlite">Lite</i>'}</div><div class="ds">${d.desc}</div></div>`).join('');
  $('#t_fonts').innerHTML = TOP_FONTS.map(([id, nm]) => `<button type="button" class="${TOPSEL.font === id ? 'on' : ''}" data-f="${id}" style="font-family:${FONT_CSS[id]},sans-serif">${nm}${locked && id !== 'manrope' ? ' 🔒' : ''}</button>`).join('');
  $('#t_br_field').style.display = TOPSEL.style === 'brasil' ? '' : 'none';
  $('#t_theme_field').style.display = TOPSEL.style === 'classic' ? '' : 'none';
}
window.postTop = postTop;
// для раздела «Кастомная статистика» (js/cstats.js)
window.KZD = { get ME() { return ME; }, get TOP_DESIGNS() { return TOP_DESIGNS; }, get TOP_FREE_D() { return TOP_FREE_D; }, get TOP_FONTS() { return TOP_FONTS; }, get FONT_CSS() { return FONT_CSS; }, toast: (m, e) => toast(m, e), save: s => save(s), upload: a => kzUpload(a), fit: () => fitPreviews() };
function postTop() { try { $('#topFrame').contentWindow.postMessage({ kzTop: collectors.top().top }, location.origin); } catch { } }

// ---------- цель сбора: стили ----------
const GOAL_DESIGNS = [
  { id: 'newyear', name: '🎄 Новогодняя ёлка', desc: 'Компактная полоса с гирляндами и снегом. Огни на ёлке зажигаются вместе со сбором. Можно поставить своё фото фоном.', pv: `<img src="/img/top/pv/goal_newyear2.webp" alt="" loading="lazy" style="width:100%;border-radius:8px;display:block">` },
  { id: 'dream', name: '🏃 К мечте', desc: 'Человечек бежит к мечте: компьютер, машина, дом… Чем больше донатов — тем ближе.', pv: `<div style="width:100%;position:relative;height:40px"><div style="position:absolute;left:0;right:22px;bottom:6px;height:5px;border-radius:5px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.25) 0 6px,transparent 6px 10px)"></div><div style="position:absolute;left:0;width:55%;bottom:6px;height:5px;border-radius:5px;background:linear-gradient(90deg,#ff3b5c,#ffb800)"></div><span style="position:absolute;left:46%;bottom:9px;font-size:18px">🏃</span><span style="position:absolute;right:0;bottom:2px;font-size:20px">🖥️</span></div>` },
  { id: 'classic', name: 'Классика KZStream', desc: 'Фирменная красно-оранжевая полоса с бегущими линиями, название внутри.', pv: `<div style="width:100%;height:24px;border-radius:6px;border:1.5px solid #ff3b5c;background:#0e0f1a;position:relative;overflow:hidden;box-shadow:0 0 10px rgba(255,59,92,.4)"><div style="position:absolute;inset:0 35% 0 0;background:repeating-linear-gradient(-45deg,rgba(255,255,255,.18) 0 5px,transparent 5px 10px),linear-gradient(90deg,#ff3b5c,#ff7a45)"></div><div style="position:absolute;inset:0;display:flex;justify-content:space-between;align-items:center;padding:0 5px;font:800 7px Montserrat Alternates;color:#fff"><span>94 250</span><span>МИКРОФОН</span><span>145 000</span></div></div>` },
  { id: 'neon', name: 'Неон-трубка', desc: 'Тонкая светящаяся полоса, процент сверху.', pv: `<div style="width:100%"><div style="display:flex;justify-content:space-between;font:800 7px Montserrat Alternates;color:#e9e6ff"><span>МИКРОФОН</span><span style="color:#ff4fd8">65%</span></div><div style="height:8px;margin:5px 0;border-radius:8px;border:1.5px solid rgba(62,230,196,.6);box-shadow:0 0 8px rgba(62,230,196,.5);position:relative"><div style="position:absolute;inset:1px 35% 1px 1px;border-radius:8px;background:linear-gradient(90deg,#3ee6c4,#8b6cff,#ff4fd8);box-shadow:0 0 8px #8b6cff"></div></div><div style="display:flex;justify-content:space-between;font:800 6.5px Onest;color:#bfe9ff"><span>94 250 ₸</span><span>145 000 ₸</span></div></div>` },
  { id: 'battery', name: 'Батарейка', desc: '10 делений, цвет меняется от красного к зелёному.', pv: `<div style="width:100%"><div style="display:flex;justify-content:space-between;font:800 7px Montserrat Alternates;color:#fff"><span>МИКРОФОН</span><span>65%</span></div><div style="display:flex;align-items:center;margin-top:5px"><div style="flex:1;display:grid;grid-template-columns:repeat(10,1fr);gap:2px;padding:2px;border:2px solid #ddd;border-radius:4px;height:20px">${[...Array(10)].map((_, i) => `<i style="border-radius:2px;background:${i < 7 ? 'hsl(78,90%,52%)' : 'rgba(255,255,255,.08)'}"></i>`).join('')}</div><div style="width:3px;height:9px;background:#ddd;border-radius:0 2px 2px 0"></div></div></div>` },
  { id: 'water', name: 'Вода', desc: 'Вертикальная колба: вода поднимается с волнами и пузырьками.', pv: `<div style="width:38px;height:62px;border:2px solid rgba(255,255,255,.75);border-radius:8px 8px 12px 12px;position:relative;overflow:hidden"><div style="position:absolute;left:0;right:0;bottom:0;height:65%;background:linear-gradient(#18c8ff,#0062e0)"></div><svg style="position:absolute;left:0;bottom:calc(65% - 2px);width:100%;height:6px" viewBox="0 0 40 6" preserveAspectRatio="none"><path d="M0 3 Q5 0 10 3 T20 3 T30 3 T40 3 V6 H0Z" fill="#18c8ff"/></svg><b style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:800 9px Montserrat Alternates;color:#fff">65%</b></div><div style="margin-left:8px;font:800 7px Montserrat Alternates;color:#fff">94 250 ₸<br><span style="opacity:.6;font-family:Onest">из 145 000</span></div>` },
  { id: 'ring', name: 'Кольцо', desc: 'Круглый прогресс с процентом в центре.', pv: `<svg width="56" height="56" viewBox="0 0 130 130" style="transform:rotate(-90deg)"><circle cx="65" cy="65" r="54" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="14"/><circle cx="65" cy="65" r="54" fill="none" stroke="#ff3b5c" stroke-width="14" stroke-linecap="round" stroke-dasharray="339" stroke-dashoffset="119"/></svg><div style="margin-left:8px;font:800 7px Montserrat Alternates;color:#fff">МИКРОФОН<br><span style="color:#ff7a45">94 250 ₸</span></div>` },
  { id: 'thermo', name: 'Градусник', desc: 'Вертикальный термометр: чем больше донатов, тем «жарче».', pv: `<div style="display:flex;flex-direction:column;align-items:center"><div style="width:12px;height:44px;border:2px solid #ddd;border-bottom:0;border-radius:8px 8px 0 0;position:relative;overflow:hidden"><i style="position:absolute;left:2px;right:2px;bottom:0;height:65%;background:#ff3b5c;border-radius:4px 4px 0 0"></i></div><div style="width:22px;height:22px;border-radius:50%;background:#ff3b5c;border:2px solid #ddd;margin-top:-3px;box-shadow:0 0 8px #ff3b5c"></div></div><div style="margin-left:10px;font:800 7px Montserrat Alternates;color:#fff">МИКРОФОН<br>94 250 ₸</div>` },
  { id: 'gold', name: 'Золото', desc: 'Премиальная золотая полоса с бегущими линиями.', pv: `<div style="width:100%;height:24px;border-radius:5px;border:1.5px solid #d4af37;background:#0b0a08;position:relative;overflow:hidden"><div style="position:absolute;inset:0 35% 0 0;background:repeating-linear-gradient(-45deg,rgba(255,255,255,.2) 0 5px,transparent 5px 10px),linear-gradient(#fcf6ba,#d4af37 45%,#aa771c)"></div><div style="position:absolute;inset:0;display:flex;justify-content:space-between;align-items:center;padding:0 5px;font:800 7px Montserrat Alternates;color:#fff;text-shadow:0 1px 3px #000"><span>94 250</span><span>МИКРОФОН</span><span style="color:#fcf6ba">145 000</span></div></div>` },
  { id: 'minimal', name: 'Минимал', desc: 'Только текст и тонкая линия — без фона, не закрывает кадр.', pv: `<div style="width:100%;color:#fff"><div style="font:800 6.5px Montserrat Alternates;opacity:.85">МИКРОФОН</div><div style="font:800 11px Montserrat Alternates">94 250 ₸ <span style="font-size:7px;opacity:.6">/ 145 000 ₸</span></div><div style="height:3px;border-radius:3px;background:rgba(255,255,255,.2);margin-top:4px"><div style="width:65%;height:100%;border-radius:3px;background:linear-gradient(90deg,#ff3b5c,#ff7a45)"></div></div></div>` },
];
let GOALSEL = 'classic', GDREAM = 'pc', GDREAM_INIT = 0;
const DREAM_LIST = [['pc', '🖥️', 'Компьютер'], ['phone', '📱', 'Телефон'], ['car', '🚗', 'Машина'], ['house', '🏠', 'Дом'], ['travel', '✈️', 'Путешествие'], ['game', '🎮', 'Игра'], ['mic', '🎤', 'Микрофон'], ['mouse', '🖱️', 'Мышка'], ['headphones', '🎧', 'Наушники'], ['event', '🎟️', 'Мероприятие']];
const goalFree = id => (ME.goal_free || ['classic', 'neon', 'battery']).includes(id);
function goalPickers() {
  const saved = ME.settings.goal.style || 'classic';
  $('#g_styles').innerHTML = GOAL_DESIGNS.map(d => { const locked = !ME.plan.shop && !goalFree(d.id);
    return `<div class="gs ${GOALSEL === d.id ? 'on' : ''}" data-g="${d.id}"><div class="gpv">${d.pv}</div><div><b>${d.name}</b>${saved === d.id ? '<span class="tg live">В ЭФИРЕ</span>' : ''}${locked ? '<span class="tg lk">🔒 Lite</span>' : ''}<p>${d.desc}</p></div></div>`; }).join('');
  $('#goalLive').textContent = (GOAL_DESIGNS.find(d => d.id === saved) || GOAL_DESIGNS[0]).name;
  $('#g_theme_field').style.display = ['classic', 'ring', 'minimal', 'dream'].includes(GOALSEL) ? '' : 'none';
  if (!GDREAM_INIT) { GDREAM = ME.settings.goal.dream || 'pc'; GDREAM_INIT = 1; }
  $('#g_bg_field').style.display = GOALSEL === 'newyear' ? '' : 'none'; goalBgUi();
  $('#g_dream_field').style.display = GOALSEL === 'dream' ? '' : 'none';
  $('#g_dreams').innerHTML = DREAM_LIST.map(([k, i, n]) => `<button type="button" data-dr="${k}" class="${GDREAM === k ? 'on' : ''}"><i>${i}</i>${n}</button>`).join('');
  goalDirty();
}
function goalBgUi() { const u = val('g_bg'), x = $('#gbgPrev'); x.style.background = u ? `center/cover no-repeat url("${u}")` : ''; x.querySelector('span').style.display = u ? 'none' : ''; }
function goalDirty() {
  const g = ME.settings.goal, dirty = GOALSEL !== (g.style || 'classic') || val('g_title') !== g.title || +val('g_target') !== +g.target || +val('g_base') !== +g.base || val('g_theme') !== g.theme || (GOALSEL === 'dream' && GDREAM !== (g.dream || 'pc'));
  const b = $('#goalSaved'); b.textContent = dirty ? '● Не сохранено' : '✓ Сохранено'; b.style.color = dirty ? '#ffc84a' : '#3ee6c4';
}
function postGoal(extra) { $('#goalFrame').style.height = ({ newyear: 250, water: 430, thermo: 400, ring: 210, battery: 170, dream: 230 }[GOALSEL] || 150) + 'px'; setTimeout(fitPreviews, 30); try { $('#goalFrame').contentWindow.postMessage(extra || { kzGoal: { style: GOALSEL, dream: GDREAM, bg: val('g_bg'), title: val('g_title') || 'Цель сбора', target: Math.min(2000000, +val('g_target') || 1), theme: val('g_theme') } }, location.origin); } catch { } }

// ---------- голоса озвучки ----------
const VOICE_LIST = [
  ['dmitry', 'Дмитрий', 'мужской · русский'], ['svetlana', 'Светлана', 'женский · русский'],
  ['daulet', 'Дәулет', 'мужской · қазақша'], ['aigul', 'Айгүл', 'женский · қазақша'],
  ['andrew', 'Эндрю', 'мужской, живой · лёгкий акцент'], ['brian', 'Брайан', 'мужской, спокойный · лёгкий акцент'],
  ['ava', 'Ава', 'женский, живой · лёгкий акцент'], ['emma', 'Эмма', 'женский, мягкий · лёгкий акцент'],
  ['hyunsu', 'Хёнсу', 'мужской · корейский акцент'],
  ['chipmunk', '🐿 Бурундук', 'смешной · писклявый, русский'], ['anime', '🌸 Аниме-тян', 'смешной · милый тонкий, с лёгким акцентом'],
  ['kid', '👶 Малыш', 'смешной · детский, русский'], ['giant', '🗿 Великан', 'смешной · очень низкий, русский'],
  ['villain', '😈 Злодей', 'смешной · зловещий, русский'], ['granny', '👵 Бабуля', 'смешной · медленный, русский'],
  ['rapper', '⚡ Скороговорка', 'смешной · очень быстрый, русский'], ['robot', '🤖 Робот', 'смешной · механический, с акцентом'],
  ['chipmunk_kk', '🐿 Тиін', 'смешной · писклявый, қазақша'], ['giant_kk', '🗿 Алып', 'смешной · низкий, қазақша'],
  ['kid_kk', '👶 Бала', 'смешной · детский, қазақша'],
];
const VFX_D = { _: [1.1, true], chipmunk: [1.5, false], anime: [1.3, false], kid: [1.3, false], giant: [0.74, false], villain: [0.84, false], granny: [0.86, false], rapper: [1.6, true], robot: [0.92, false], chipmunk_kk: [1.5, false], giant_kk: [0.74, false], kid_kk: [1.3, false] };
function vfxD(a, v, r) { const f = VFX_D[v] || VFX_D._; try { a.preservesPitch = f[1]; a.playbackRate = Math.max(.5, Math.min(3, f[0] * (r || 1))); } catch { } return a; }
window.vfxD = vfxD;
window.VOICE_LIST = VOICE_LIST; // и для озвучки чата TikTok
let VOICESEL = 'dmitry', voiceAudio = null, VMIX = false, VSET = new Set();
const FREE_VOICES = ['dmitry', 'svetlana', 'daulet', 'aigul', 'andrew', 'emma', 'ava', 'brian'];
function voicePicker() {
  const all = !!(ME && ME.plan && ME.plan.voicesAll);
  $('#a_voices').innerHTML = VOICE_LIST.map(([id, nm, ds]) => { const lite = !FREE_VOICES.includes(id); return `<div class="vc ${(VMIX ? VSET.has(id) : VOICESEL === id) ? 'on' : ''} ${VMIX ? 'mix' : ''} ${lite && !all ? 'lk' : ''}" data-v="${id}"><button type="button" class="play" data-play="${id}" title="Прослушать">▶</button><b>${nm}${lite ? ' <i class="vlite">Lite</i>' : ''}</b><span>${ds}</span></div>`; }).join('');
  const mx = document.getElementById('a_vmix'); if (mx) { mx.checked = VMIX; const n = document.getElementById('a_vmix_n'); if (n) n.textContent = VMIX ? `выбрано: ${VSET.size}` : ''; }
}

// ---------- стиль алерта и «Мои алерты» (главная) ----------
const ALERT_STYLES = [
  { id: 'card', name: 'Карточка с фото', desc: 'Своё фото, прозрачность, цвета и шрифт', free: true, pv: `<div style="display:flex;align-items:center;gap:6px;padding:6px 9px;border-radius:12px;background:linear-gradient(110deg,rgba(15,59,58,.85),rgba(75,42,122,.85));border:1px solid rgba(255,255,255,.3)"><i style="width:22px;height:22px;border-radius:50%;background:linear-gradient(135deg,#5ef2e6,#4b2a7a)"></i><div style="text-align:left;line-height:1.1"><b style="font-size:9px;color:#fff">Аружан <span style="color:#5ef2e6">555 ₸</span></b><br><span style="font-size:8px;color:#fff">Привет!</span></div></div>` },
  { id: 'bills', name: 'Купюры 💵', desc: 'Вылетают 5 купюр и ложатся веером', free: true, pv: `<div style="position:relative;height:74px;width:100%"><i style="position:absolute;left:12%;top:18px;width:62px;height:31px;border-radius:4px;background:linear-gradient(115deg,#bfe3f2,#d9c9f2 40%,#f2c9de);border:1.5px solid #fff;transform:rotate(-22deg)"></i><i style="position:absolute;left:29%;top:8px;width:62px;height:31px;border-radius:4px;background:linear-gradient(115deg,#bfe3f2,#d9c9f2 40%,#f2c9de);border:1.5px solid #fff;transform:rotate(-10deg)"></i><i style="position:absolute;left:calc(50% - 31px);top:4px;width:62px;height:31px;border-radius:4px;background:linear-gradient(115deg,#bfe3f2,#d9c9f2 40%,#f2c9de);border:1.5px solid #fff;display:grid;place-items:center;font:800 11px sans-serif;color:#6a3fb8">₸</i><i style="position:absolute;right:29%;top:8px;width:62px;height:31px;border-radius:4px;background:linear-gradient(115deg,#bfe3f2,#d9c9f2 40%,#f2c9de);border:1.5px solid #fff;transform:rotate(10deg)"></i><i style="position:absolute;right:12%;top:18px;width:62px;height:31px;border-radius:4px;background:linear-gradient(115deg,#bfe3f2,#d9c9f2 40%,#f2c9de);border:1.5px solid #fff;transform:rotate(22deg)"></i><b style="position:absolute;left:0;right:0;bottom:2px;text-align:center;font-size:12px">Али А. — 5 000 ₸</b></div>` },
  { id: 'classic', name: 'Классика KZStream', desc: 'Летающие деньги + карточка с именем', free: true, pv: `<div style="text-align:center"><div style="font-size:30px;line-height:1.15">💸</div><div style="padding:6px 10px;border-radius:8px;border:1.5px solid #ff3b5c;background:#0e0f1a;font:800 9px Montserrat Alternates;color:#fff">Али А. — <span style="color:#ff7a45">1 000 ₸</span></div></div>` },
];
// «Сохранить» сверху сохраняет всё на странице алертов: настройки, видео-алерты по сумме и карточку с фото
function alertsExtra() {
  const x = {};
  const rows = [...document.querySelectorAll('#vaList .va')];
  if (rows.length) {
    const pool = rows.filter(r => r.querySelector('[type=checkbox]').checked).map(vaRow);
    const same = JSON.stringify(pool) === JSON.stringify(poolObjs());
    if (!same) {
      x.pool = ME.plan.shop ? pool : pool.slice(0, 1);
      const L = ME.settings.alerts.layout;
      if (pool.length && L !== 'meme' && !poolObjs().length) x.layout = 'meme';
      if (!pool.length && L === 'meme') x.layout = 'classic';
    }
  }
  try { if (typeof acardRead === 'function' && document.getElementById('cc_font')) { if (ACARD) { acardRead(); x.card = ACARD; } } } catch { }
  return x;
}
const vaRow = r => ({ url: r.dataset.va, min: +r.querySelector('[type=number]').value || 0, mute: !!r.querySelector('.vmute.off'), sound: r.querySelector('.vsel').value, dur: +r.querySelector('input.vdur').value || 0 });
const poolObjs = () => (ME.settings.alerts.pool || []).map(x => typeof x === 'string' ? { url: x, min: 0 } : x);
const poolUrls = () => poolObjs().map(x => x.url);
const ALERT_LIB = [
  ['money-rain', 'Дождь из денег'], ['champion', 'Чемпион'], ['psycho', 'Психопат'], ['mentalist', 'Ментал'],
];
const libUrl = ([id, , img]) => `/alerts-lib/${id}.${img ? 'webp' : 'mp4'}`;
function alertStyles() {
  const a = ME.settings.alerts, L = a.layout || 'classic', pool = poolUrls();
  const mine = FILES.filter(f => /^(video|image)\//.test(f.mime));
  $('#myAlerts').innerHTML = mine.map(f => `<div class="ma ${pool.includes(f.url) ? 'on' : ''}" data-ma="${f.url}">${f.mime.startsWith('video') ? `<video src="${f.url}#t=0.5" muted preload="metadata"></video>` : `<img src="${f.url}">`}<span class="ck">${pool.includes(f.url) ? '✓' : ''}</span><span class="nmm">${esc(f.name)}</span></div>`).join('') || '<div class="muted" style="font-size:13px;grid-column:1/-1">Загрузите своё видео или гифку — например, мем. При донате оно появится, снизу будет имя донатера и его текст, а голос прочитает сообщение.</div>';
  $('#libAlerts').innerHTML = ALERT_LIB.map(l => { const [id, nm, img] = l, url = libUrl(l), on = pool.includes(url);
    return `<div class="ma ${on ? 'on' : ''}" data-ma="${url}">${img ? `<img class="ct" src="${url}" loading="lazy" alt="">` : `<video src="${url}" poster="/alerts-lib/${id}.jpg" muted loop playsinline preload="none"></video>`}<span class="ck">${on ? '✓' : ''}</span><span class="nmm">${nm}</span></div>`; }).join('');
  acardUi(); alMode();
  $('#asGrid').innerHTML = ALERT_STYLES.map(st => `<div class="as ${L === st.id ? 'on' : ''}" data-as="${st.id}"><div class="ap">${st.pv}</div>${!st.free && !ME.plan.shop ? '<span class="tg">🔒 Lite</span>' : ''}<b>${st.name}</b><span>${st.desc}</span></div>`).join('');
}
function sndOpts(cur) {
  const o = (v, n) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(n)}</option>`;
  return `<optgroup label="Звуки KZStream">${SFX.map((n, i) => o(`/sfx/s${i + 1}.mp3`, n)).join('')}</optgroup>` + (FILES.some(f => f.mime.startsWith('audio')) ? `<optgroup label="Мои звуки">${FILES.filter(f => f.mime.startsWith('audio')).map(f => o(f.url, f.name)).join('')}</optgroup>` : '') + `<option value="__up">＋ Загрузить свой звук…</option>`;
}
function vidAmounts() {
  const P = poolObjs(), byUrl = Object.fromEntries(P.map(x => [x.url, x]));
  const items = [...ALERT_LIB.map(l => ({ url: libUrl(l), poster: l[2] ? '' : `/alerts-lib/${l[0]}.jpg`, img: !!l[2], nm: l[1], lib: true })),
    ...FILES.filter(f => /^(video|image)\//.test(f.mime)).map(f => ({ url: f.url, nm: f.name, img: !f.mime.startsWith('video') }))];
  $('#vaList').innerHTML = items.map(it => { const on = !!byUrl[it.url], min = on ? byUrl[it.url].min || 0 : '';
    return `<div class="va ${on ? 'on' : ''}" data-va="${esc(it.url)}"><div class="vth">${it.img ? `<img ${it.lib ? 'class="ct"' : ''} loading="lazy" src="${esc(it.url)}">` : `<video src="${esc(it.url)}" ${it.poster ? `poster="${it.poster}"` : ''} muted loop playsinline preload="${it.poster ? 'none' : 'metadata'}"></video>`}</div>
      <div class="vnm"><b>${esc(it.nm)}</b><span>${it.lib ? 'Готовый алерт KZStream' : 'Ваш файл'}</span></div>
      <label class="vmin">от <input type="number" min="0" step="100" value="${min}" placeholder="0"> ₸</label>
      <label class="sw2"><input type="checkbox" ${on ? 'checked' : ''}><i></i></label>
      <div class="vsnd">${it.img ? '' : `<button type="button" class="vmute ${on && byUrl[it.url].mute ? 'off' : ''}" title="Звук самого видео">${on && byUrl[it.url].mute ? '🔇 Звук видео выкл' : '🔊 Звук видео вкл'}</button>`}
        <select class="vsel" title="Свой звук при показе"><option value="">${it.img ? '🔈 Без своего звука' : '🎵 Свой звук: нет'}</option>${sndOpts(on ? byUrl[it.url].sound : '')}</select>
        <button type="button" class="vplay" title="Прослушать свой звук">▶</button>
        <label class="vdurw" title="Сколько секунд показывать. Пусто — ${it.img ? 'как в настройках алерта' : 'до конца видео'}">⏱ <input class="vdur" type="number" min="0" max="120" step="1" value="${on && byUrl[it.url].dur ? byUrl[it.url].dur : ''}" placeholder="${it.img ? 'авто' : 'всё'}"> сек</label></div></div>`; }).join('');
}
// реклама KZStream с промокодом в ТОПе и цели: на Free всегда включена, на Lite/Pro — галочка
function adUi(id, on) { const el = document.getElementById(id); if (!el) return; const free = !ME.plan.shop; el.checked = free ? true : !!on; el.disabled = free;
  const n = document.getElementById(id + '_n'); if (n) n.innerHTML = free ? 'На тарифе Free реклама включена всегда. С тарифа <b>Lite</b> её можно выключить.' : `Каждые 35 сек на 8 сек: «KZStream — лучший донат-сервис в Казахстане» и ваш промокод <b>${ME.promo ? ME.promo.mine : ''}</b> (−${ME.promo ? ME.promo.discount : 20}% на тариф). Кто купит по нему — вам бонус.`; }
// ---------- режим алертов: обычные или мем-алерты ----------
function alMode(force) {
  const L = ME.settings.alerts.layout || 'classic', m = force || (L === 'meme' ? 'meme' : 'normal');
  document.querySelectorAll('#alMode [data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
  const sh = (id, on) => { const e = document.getElementById(id); if (e) e.style.display = on ? '' : 'none'; };
  sh('asMeme', m === 'meme'); sh('asNormal', m === 'normal'); sh('vaCard', m === 'meme');
}
async function alModeSet(m) {
  const a = ME.settings.alerts;
  if (m === 'meme') {
    if (!poolObjs().length) { alMode('meme'); return toast('Выберите видео или загрузите своё — и мем-алерты включатся'); }
    if (a.layout !== 'meme') await saveAlerts({ layout: 'meme' }, 'Включены мем-алерты ✓');
  } else if (a.layout === 'meme') await saveAlerts({ layout: 'classic' }, 'Включены обычные алерты ✓');
  alMode(m);
}
if (document.getElementById('alMode')) {
  $('#alMode').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) alModeSet(b.dataset.mode); });
  // при первом заходе в «Алерты» — спрашиваем, какие алерты нужны
}
function alAsk() {
  if (location.hash !== '#alerts' || typeof ME === 'undefined' || !ME || !document.getElementById('alMode')) return; try { if (localStorage.kzAlAsked) return; localStorage.kzAlAsked = 1; } catch { return; }
  const m = document.createElement('div'); m.className = 'al-modal';
  m.innerHTML = `<div class="in"><h2 style="margin:0 0 6px">Какие алерты показывать в эфире?</h2><p class="hint">Это можно поменять в любой момент вверху раздела «Алерты».</p><div class="al-mode">${$('#alMode').innerHTML.replace(/ class="on"/g, '')}</div></div>`;
  document.body.appendChild(m);
  m.addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) { alModeSet(b.dataset.mode); m.remove(); } else if (e.target === m) m.remove(); });
}
// ---------- ✨ анимации алертов ----------
const ANIMS = [
  { id: 'gift', img: '/w/cs/gift.png', nm: 'Новогодний подарок', ds: 'Падает, трясётся, крышка с бантом слетает — внутри записка', e: '🎁', bg: 'linear-gradient(160deg,#1b2a4a,#0d1426)', sp: ['❄️', '✨', '❄️'] },
  { id: 'letter', img: '/w/cs/letter.png', nm: 'Письмо', ds: 'Конверт прилетает, печать отскакивает, письмо раскрывается', e: '💌', bg: 'linear-gradient(160deg,#3a1630,#1a0b18)', sp: ['💖', '💕', '✨'] },
  { id: 'chest', img: '/w/cs/chest.png', nm: 'Сундук с сокровищами', ds: 'Падает, гремит, открывается — лучи и фонтан монет', e: '🧰', bg: 'linear-gradient(160deg,#3a2508,#160d05)', sp: ['🪙', '💎', '🪙'] },
  { id: 'case', img: '/w/cs/case.svg', nm: 'Кейс как в CS2', ds: 'Кейс открывается, лента крутится — выпадает донат зрителя', e: '🎰', bg: 'linear-gradient(160deg,#2a1f3a,#0d0b14)', sp: ['💎', '🔥', '⭐'] },
  { id: 'fireworks', bgimg: '/w/cs/fireworks.jpg', nm: 'Салют', ds: 'Ракеты взрываются, загорается неоновая табличка', e: '🎆', bg: 'linear-gradient(160deg,#1a0f3a,#06040f)', sp: ['✨', '⭐', '💥'] },
];
function anList() {
  const box = $('#anList'); if (!box) return;
  $('#anOn').checked = !!ME.settings.alerts.anim_on;
  const cur = Object.fromEntries((ME.settings.alerts.anims || []).map(x => [x.id, x]));
  const need = { gift: 'free', case: 'pro' }, okP = id => { const n = need[id] || 'lite'; return n === 'free' || (n === 'lite' && ME.plan.shop) || (n === 'pro' && ME.plan.id === 'pro'); };
  box.innerHTML = ANIMS.map((a, i) => { const c = cur[a.id], on = !!c, lock = !okP(a.id), lockNm = (need[a.id] || 'lite') === 'pro' ? 'Pro' : 'Lite';
    return `<div class="anc ${on ? 'on' : ''}" data-an="${a.id}"><div class="anp" style="background:${a.bg}">${a.bgimg ? `<div class="anbg" style="background-image:url(${a.bgimg})"></div>` : `<div class="anglow"></div><div class="e"><img src="${a.img}" alt="" style="height:100px;max-width:210px;object-fit:contain;display:block"></div>`}${lock ? `<span style="position:absolute;top:8px;right:8px;z-index:2;background:rgba(0,0,0,.7);color:#fff;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:700">🔒 ${lockNm}</span>` : ''}</div>
      <div class="anb"><div class="ant"><div><b>${a.nm}</b> ${{ free: '<i class="wb free" style="font-style:normal;display:inline-block;margin-left:4px">Бесплатно</i>', lite: '<i class="wb lite" style="font-style:normal;display:inline-block;margin-left:4px">Lite</i>', pro: '<i class="wb lite" style="font-style:normal;display:inline-block;margin-left:4px;background:#ff3b5c;color:#fff">Pro</i>' }[need[a.id] || 'lite']}<span>${a.ds}</span></div><label class="sw2" ${lock ? `title="Доступно на тарифе ${lockNm}"` : ''}><input type="checkbox" ${on ? 'checked' : ''} ${lock ? 'disabled' : ''}><i></i></label></div>
        <div class="anr"><label class="vmin">от <input type="number" min="0" step="100" value="${on ? c.min || 0 : ''}" placeholder="0"> ₸</label><button type="button" class="btn btn-ghost btn-sm anshow">▶ Показать</button></div>
        <div class="anr"><select class="ansnd" title="Звук анимации"><option value="">🔔 Звук анимации (встроенный)</option><option value="none" ${on && c.sound === 'none' ? 'selected' : ''}>🔈 Без звука</option>${sndOpts(on ? c.sound : '')}</select></div></div></div>`; }).join('');
}
const anRead = () => [...document.querySelectorAll('#anList .anc')].filter(r => r.querySelector('[type=checkbox]').checked)
  .map(r => ({ id: r.dataset.an, min: +r.querySelector('[type=number]').value || 0, sound: r.querySelector('.ansnd').value }));
if (document.getElementById('anList')) {
  $('#anList').addEventListener('change', e => { const r = e.target.closest('.anc'); if (!r) return;
    if ((e.target.type === 'number' && e.target.value !== '') || e.target.classList.contains('ansnd')) r.querySelector('[type=checkbox]').checked = true;
    r.classList.toggle('on', r.querySelector('[type=checkbox]').checked); });
  $('#anList').addEventListener('click', e => { const b = e.target.closest('.anshow'); if (!b) return; const r = b.closest('.anc');
    const amt = Math.max(+r.querySelector('[type=number]').value || 0, 1000), msg = { kzDemo: { anim: r.dataset.an, anim_sound: r.querySelector('.ansnd').value, amount: amt } };
    anDemo(msg); });
  $('#anSave').addEventListener('click', () => { const an = anRead(), on = $('#anOn').checked;
    if (on && !an.length) return toast('Включите хотя бы одну анимацию', true);
    saveAlerts({ anim_on: on, anims: an }, on ? 'Сохранено ✓ Анимационные алерты включены' : 'Сохранено ✓'); });
}
// окно-превью анимации: виджет алертов в рамке 16:9 поверх страницы
function anDemo(msg) {
  let m = document.getElementById('anModal');
  if (!m) {
    m = document.createElement('div'); m.id = 'anModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,6,12,.82);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:20px';
    m.innerHTML = `<div style="position:relative;width:min(1100px,94vw);aspect-ratio:16/9;border-radius:18px;overflow:hidden;border:2px solid var(--line);background:linear-gradient(135deg,#3a4a6a,#141a2b)">
      <iframe id="anFrame" allow="autoplay" style="position:absolute;left:0;top:0;width:1920px;height:1080px;border:0;transform-origin:0 0;background:transparent"></iframe>
      <div style="position:absolute;left:14px;top:12px;font:700 13px Onest,sans-serif;color:#fff;opacity:.75">Превью · так алерт будет выглядеть в эфире (1920×1080)</div>
      <button type="button" id="anClose" class="btn btn-ghost btn-sm" style="position:absolute;right:12px;top:10px">✕ Закрыть</button></div>`;
    document.body.appendChild(m);
    const fr = m.querySelector('#anFrame'), box = fr.parentElement;
    const fit = () => { fr.style.transform = `scale(${box.clientWidth / 1920})`; }; fit(); addEventListener('resize', fit);
    m.addEventListener('click', e => { if (e.target === m || e.target.id === 'anClose') { m.style.display = 'none'; fr.src = 'about:blank'; } });
  }
  m.style.display = 'flex';
  const fr = m.querySelector('#anFrame'); fr.parentElement.offsetWidth; fr.style.transform = `scale(${fr.parentElement.clientWidth / 1920})`;
  const send = () => fr.contentWindow && fr.contentWindow.postMessage(msg, location.origin);
  if (!fr.src || fr.src === 'about:blank' || !fr.src.includes('alerts')) { fr.src = ME.urls.widgets.alerts + '&preview'; fr.addEventListener('load', () => setTimeout(send, 1200), { once: true }); }
  else send();
}
// ---------- «Карточка с фото»: настройки ----------
const ACARD_DEF = { img: '', bg: '#0f3b3a', bg2: '#4b2a7a', op: 0.75, grad: true, border: '#ffffff', name: '#ffffff', sum: '#5ef2e6', text: '#ffffff', font: 'unbounded', radius: 28, pos: 'center' };
const ACARD_FONTS = [['unbounded', 'Montserrat Alternates'], ['manrope', 'Onest'], ['montserrat', 'Montserrat'], ['russo', 'Exo 2'], ['rubik', 'Rubik'], ['comfortaa', 'Comfortaa'], ['oswald', 'Oswald'], ['lobster', 'Lobster'], ['caveat', 'Caveat'], ['pixel', 'Press Start 2P']];
const ACARD_PRESETS = [['Бирюза', { bg: '#0f3b3a', bg2: '#4b2a7a', sum: '#5ef2e6', name: '#ffffff', text: '#ffffff', grad: true }], ['Огонь', { bg: '#7a1020', bg2: '#ff7a00', sum: '#ffd23f', name: '#ffffff', text: '#ffffff', grad: true }], ['Неон', { bg: '#120a2e', bg2: '#ff2bd6', sum: '#00f0ff', name: '#ffffff', text: '#e9e3ff', grad: true }], ['Лес', { bg: '#0b3d1e', bg2: '#1f7a4c', sum: '#b8ff6a', name: '#ffffff', text: '#eaffea', grad: true }], ['Золото', { bg: '#1a1408', bg2: '#5a4310', sum: '#ffcf4a', name: '#fff6dc', text: '#fff6dc', grad: true }], ['Белый', { bg: '#ffffff', bg2: '#e6ecff', sum: '#ff3b5c', name: '#111111', text: '#333333', grad: true }], ['Без фона', { op: 0 }]];
let ACARD = null;
function acardUi() {
  const box = $('#cardCfg'); if (!box) return;
  box.hidden = (ME.settings.alerts.layout || 'classic') !== 'card';
  if (!ACARD) ACARD = { ...ACARD_DEF, ...(ME.settings.alerts.card || {}) };
  if (!box.dataset.init) {
    box.dataset.init = 1;
    $('#cc_font').innerHTML = ACARD_FONTS.map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
    $('#cc_presets').innerHTML = ACARD_PRESETS.map(([n], i) => `<button type="button" class="btn btn-ghost btn-sm" data-cp="${i}">${n}</button>`).join('');
    $('#cc_presets').onclick = e => { const b = e.target.closest('[data-cp]'); if (!b) return; Object.assign(ACARD, { op: ACARD.op || .75 }, ACARD_PRESETS[+b.dataset.cp][1]); acardFill(); acardPv(); };
    box.addEventListener('input', () => { acardRead(); acardPv(); });
    box.addEventListener('change', () => { acardRead(); acardPv(); });
    if (document.getElementById('cc_save')) $('#cc_save').onclick = () => { acardRead(); saveAlerts({ card: ACARD, layout: 'card' }, 'Карточка сохранена ✓ — отправьте тестовый донат'); };
    $('#cc_imgClear').onclick = () => { ACARD.img = ''; acardFill(); acardPv(); };
  }
  const imgs = FILES.filter(f => /^image\//.test(f.mime));
  $('#cc_img').innerHTML = '<option value="">— без фото (первая буква имени) —</option>' + imgs.map(f => `<option value="${f.url}">${f.name}</option>`).join('');
  acardFill(); acardPv();
}
function acardFill() { for (const k of ['bg', 'bg2', 'border', 'name', 'sum', 'text', 'font', 'pos']) $('#cc_' + k).value = ACARD[k]; $('#cc_img').value = ACARD.img || ''; $('#cc_op').value = Math.round(ACARD.op * 100); $('#cc_opv').textContent = Math.round(ACARD.op * 100) + '%'; $('#cc_radius').value = ACARD.radius; $('#cc_grad').checked = !!ACARD.grad; }
function acardRead() { for (const k of ['bg', 'bg2', 'border', 'name', 'sum', 'text', 'font', 'pos']) ACARD[k] = $('#cc_' + k).value; ACARD.img = $('#cc_img').value; ACARD.op = +$('#cc_op').value / 100; $('#cc_opv').textContent = $('#cc_op').value + '%'; ACARD.radius = +$('#cc_radius').value; ACARD.grad = $('#cc_grad').checked; $('#cc_bg2w').style.opacity = ACARD.grad ? 1 : .4; }
function acardPv() {
  const C = ACARD, f = ACARD_FONTS.find(x => x[0] === C.font) || ACARD_FONTS[0], ha = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  if (!document.getElementById('ccf-' + C.font)) { const l = document.createElement('link'); l.id = 'ccf-' + C.font; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + f[1].replace(/ /g, '+') + ':wght@400;600;700;800&display=swap'; document.head.appendChild(l); }
  const bg = C.op <= 0 ? 'transparent' : C.grad ? `linear-gradient(110deg,${ha(C.bg, C.op)},${ha(C.bg2, C.op)})` : ha(C.bg, C.op);
  $('#cc_pv').innerHTML = `<div style="display:flex;align-items:center;gap:16px;padding:16px 26px 16px 16px;border-radius:${C.radius * .6}px;background:${bg};border:2px solid ${ha(C.border, C.op <= 0 ? 0 : .28)};font-family:'${f[1]}',Onest;max-width:100%">
    <div style="flex:none;width:84px;height:84px;border-radius:50%;background:${C.img ? `center/cover url('${C.img}')` : `linear-gradient(135deg,${C.sum},${C.bg2})`};display:grid;place-items:center;color:#fff;font:800 36px Montserrat Alternates">${C.img ? '' : 'А'}</div>
    <div style="min-width:0;text-align:left"><div style="font-size:26px;font-weight:800;color:${C.name};text-shadow:0 2px 10px rgba(0,0,0,.35)">Аружан <span style="color:${C.sum}">555 ₸</span></div><div style="margin-top:4px;font-size:18px;font-weight:700;color:${C.text};text-shadow:0 2px 8px rgba(0,0,0,.35)">Привет! Классный стрим 🔥 · 🎵 заказ музыки</div></div></div>`;
}
async function saveAlerts(part, msg) {
  try { const r = await api('/api/settings', { method: 'PUT', body: { alerts: part } }); ME.settings = r.settings; if (r.warnings?.length) toast(r.warnings.join('. '), true); else toast(msg || 'Сохранено ✓'); alertStyles(); vidAmounts(); anList(); }
  catch (e) { toast(e.message, true); }
}

// ---------- страница доната: картинки и «Поделиться» ----------
function shareBlock() {
  const url = ME.urls.page, text = `Поддержать меня донатом через Kaspi: ${url}`;
  val('shareUrl', url); $('#shareOpen').href = url;
  $('#shareTg').href = 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent('Поддержать меня донатом через Kaspi');
  $('#shareWa').href = 'https://wa.me/?text=' + encodeURIComponent(text);
  try {
    const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
    const n = qr.getModuleCount(), cv = $('#shareQr'), c = cv.getContext('2d'), sz = 180, cell = sz / (n + 2);
    c.fillStyle = '#fff'; c.fillRect(0, 0, sz, sz); c.fillStyle = '#0e0f1a';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (qr.isDark(r, k)) c.fillRect(Math.floor((k + 1) * cell), Math.floor((r + 1) * cell), Math.ceil(cell), Math.ceil(cell));
    // логотип KZStream в центре
    const m = sz / 2, lw = 34; c.fillStyle = '#fff'; c.fillRect(m - lw / 2 - 3, m - lw / 2 - 3, lw + 6, lw + 6);
    const g = c.createLinearGradient(m - lw / 2, m - lw / 2, m + lw / 2, m + lw / 2); g.addColorStop(0, '#ff3b5c'); g.addColorStop(1, '#ff7a45');
    c.fillStyle = g; c.beginPath(); c.roundRect(m - lw / 2, m - lw / 2, lw, lw, 8); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(m - 6, m - 9); c.lineTo(m - 6, m + 9); c.lineTo(m + 9, m); c.closePath(); c.fill();
  } catch { }
}

// ---------- телефон: превью виджетов показываем уменьшенной копией «как на компьютере» ----------
// На компьютере ничего не меняется: функция работает только на узких экранах.
const MOB = matchMedia('(max-width:760px)');
const PREVIEW_W = { prevFrame: [760, 428], rFrame: [760, 428], mHereFrame: [760, 428], goalFrame: [680, 0], infoFrame: [560, 0], faceitFrame: [860, 0] };
function fitPreviews() {
  Object.entries(PREVIEW_W).forEach(([id, [vw0, vh]]) => { let vw = vw0;
    const f = document.getElementById(id); if (!f) return;
    if (id === 'goalFrame') vw = ['water', 'thermo'].includes(GOALSEL) ? 300 : GOALSEL === 'ring' ? 520 : 680;
    if (id === 'faceitFrame') vw = { row: 860, card: 520, col: 300 }[FCL.layout] || 860;
    const box = f.parentElement, abs = vh > 0;
    if (!MOB.matches) { f.classList.remove('mob-scale'); f.style.transform = ''; f.style.width = ''; f.style.marginBottom = ''; f.style.marginRight = ''; if (abs) f.style.height = ''; return; }
    const cw = box.clientWidth - (abs ? 0 : parseFloat(getComputedStyle(box).paddingLeft) + parseFloat(getComputedStyle(box).paddingRight));
    if (!cw) return;
    const k = Math.min(1, cw / vw);
    f.classList.add('mob-scale'); f.style.width = vw + 'px'; f.style.transform = `scale(${k})`;
    if (abs) f.style.height = vh + 'px';
    else { const h = parseFloat(f.style.height) || f.offsetHeight; f.style.marginBottom = -(h * (1 - k)) + 'px'; f.style.marginRight = -(vw * (1 - k)) + 'px'; }
  });
}
addEventListener('resize', () => requestAnimationFrame(fitPreviews));
MOB.addEventListener?.('change', fitPreviews);
addEventListener('hashchange', () => setTimeout(fitPreviews, 60));
setInterval(() => { if (MOB.matches) fitPreviews(); }, 1500);

// ---------- FACEIT ----------
const FC_OPTS = [['level', 'Уровень FACEIT'], ['elo', 'ELO'], ['today', 'Сегодня: ELO и W-L'], ['kd', 'K/D'], ['wr', 'Winrate'], ['hs', 'HS %'], ['adr', 'ADR'], ['matches', 'Матчей'], ['streak', 'Серия побед'], ['last', 'Последние 5 матчей'], ['flag', 'Флаг страны']];
const FC_COL = l => l >= 10 ? '#fe1f00' : l >= 8 ? '#ff6309' : l >= 4 ? '#ffc800' : l >= 2 ? '#1ce400' : '#9aa0b0';
let FCP = null;
function fcShow() { const o = {}; document.querySelectorAll('#fcOpts input').forEach(i => o[i.dataset.k] = i.checked); return o; }
let FCL = { style: 'classic', layout: 'row' };
function fcLook() {
  document.querySelectorAll('#fcStyle button').forEach(b => b.classList.toggle('on', b.dataset.v === FCL.style));
  document.querySelectorAll('#fcLayout button').forEach(b => b.classList.toggle('on', b.dataset.v === FCL.layout));
  $('#faceitFrame').style.height = { row: 150, card: 330, col: 520 }[FCL.layout] + 'px'; setTimeout(fitPreviews, 30); fcPost();
}
function fcPost() { try { $('#faceitFrame').contentWindow.postMessage({ kzFaceitShow: fcShow(), kzFaceitLook: FCL, kzFaceit: FCP }, location.origin); } catch { } }
function fcAccount(p) {
  FCP = p; $('#fcLink').classList.toggle('hide', !!p); $('#fcAcc').classList.toggle('hide', !p);
  if (p) { $('#fcAva').src = p.avatar || '/favicon.svg'; $('#fcName').textContent = p.nick; $('#fcSub').textContent = `CS2 · ELO ${p.elo}`; $('#fcLv').textContent = p.level; $('#fcLv').style.background = FC_COL(p.level); }
  fcPost();
}
function fcInit() {
  const F = (ME.settings.faceit || {}).show || {};
  $('#fcOpts').innerHTML = FC_OPTS.map(([k, nm]) => `<label class="fc-opt">${nm}<span class="sw2"><input type="checkbox" data-k="${k}" ${F[k] ? 'checked' : ''}><i></i></span></label>`).join('');
  { const f = ME.settings.faceit || {}; FCL = { style: f.style || 'classic', layout: f.layout || 'row' }; }
  val('fcUrl', ME.urls.widgets.faceit || ''); fcLook();
  if (!$('#faceitFrame').src) { $('#faceitFrame').onload = () => setTimeout(fcPost, 300); $('#faceitFrame').src = (ME.urls.widgets.faceit || '') + '&demo'; }
  if ((ME.settings.faceit || {}).nick) api('/api/faceit/me').then(r => fcAccount(r.player)).catch(() => { fcAccount(null); val('fcNick', ME.settings.faceit.nick); });
  else fcAccount(null);
}

// ---------- карточки: банки и соцсети ----------
const CARD_DEF = [
  ['kaspi', 'Kaspi', '<img src="/img/logo/kaspi.png">', 'Номер телефона или карты Kaspi', 'Получатель, напр. Алибек Т.'],
  ['halyk', 'Halyk Bank', '<img src="/img/logo/halyk.png">', 'Номер карты или телефона Halyk', 'Получатель'],
  ['freedom', 'Freedom Bank', '<img src="/img/logo/freedom.png">', 'Номер карты или телефона Freedom', 'Получатель'],
  ['twitch', 'Twitch', '<span style="background:#9146ff;width:100%;height:100%;display:grid;place-items:center"><svg viewBox="0 0 24 24" fill="#fff"><path d="M4 2 2.5 6v14h5v3h3l3-3h4l5-5V2H4zm16 12-3 3h-5l-3 3v-3H5V4h15v10z"/></svg></span>', 'Ник на Twitch', 'Подпись, напр. «стримы каждый день»'],
  ['instagram', 'Instagram', '<span style="background:linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf);width:100%;height:100%;display:grid;place-items:center"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></svg></span>', '@ник в Instagram', 'Подпись'],
  ['youtube', 'YouTube', '<span style="background:#ff0000;width:100%;height:100%;display:grid;place-items:center"><svg viewBox="0 0 24 24"><path d="M9 7v10l8-5z" fill="#fff"/></svg></span>', 'Название канала', 'Подпись'],
  ['telegram', 'Telegram', '<span style="background:#229ed9;width:100%;height:100%;display:grid;place-items:center"><svg viewBox="0 0 24 24" fill="#fff"><path d="M21.6 4.2 2.9 11.4c-1.3.5-1.3 1.2-.2 1.5l4.8 1.5 1.8 5.6c.2.6.1.9.8.9.5 0 .7-.2 1-.5l2.3-2.3 4.8 3.6c.9.5 1.5.2 1.7-.8l3.1-14.7c.3-1.3-.5-1.9-1.4-1.6z"/></svg></span>', '@канал или t.me/ссылка', 'Подпись, напр. «новости стрима»'],
  ['blackrussia', 'Black Russia', '<img src="/img/logo/blackrussia.png">', 'Ник_Нейм', 'Сервер, напр. RED'],
];
function cardsInit() {
  const C = ME.settings.cards || {}, base = ME.urls.widgets.card;
  $('#cardsGrid').innerHTML = CARD_DEF.map(([k, nm, ic, ph, ph2]) => `<div class="ck2" data-ck="${k}"><div class="hd2"><i>${ic}</i>${nm}</div>
    <input data-f="value" maxlength="60" placeholder="${ph}" value="${esc((C[k] || {}).value || '')}"><input data-f="name" maxlength="40" placeholder="${ph2}" value="${esc((C[k] || {}).name || '')}">${k === 'blackrussia' ? `<input data-f="promo" maxlength="30" placeholder="Промокод (если есть)" value="${esc((C[k] || {}).promo || '')}">` : ''}
    <iframe data-pv="${k}" src="${base}&k=${k}&demo"></iframe>
    <div class="shape2" data-shape="${k}"><button type="button" data-l="wide">▬ В ширину</button><button type="button" data-l="tall">▮ В толщину</button></div>
    <div class="copy-row"><input readonly value="${base}&k=${k}" id="cardUrl_${k}"><button class="btn btn-ghost btn-sm" data-copy="cardUrl_${k}">Копировать</button></div></div>`).join('');
  CARD_DEF.forEach(([k]) => { let l = 'wide'; try { l = localStorage['kzShape_' + k] || 'wide'; } catch { } cardShape(k, l, true); });
  $('#cardsGrid').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b) return; const k = b.parentNode.dataset.shape; cardShape(k, b.dataset.l); toast((b.dataset.l === 'tall' ? 'Форма «в толщину»' : 'Форма «в ширину»') + ' — скопируйте ссылку заново'); });
  document.querySelectorAll('#cardsGrid iframe').forEach(f => f.onload = () => setTimeout(() => cardPost(f.dataset.pv), 200));
  rotInit();
}
// ---------- сменяющаяся карточка ----------
let ROT = { ks: ['kaspi', 'halyk', 'freedom'], iv: 5, l: 'wide' }; try { ROT = { ...ROT, ...JSON.parse(localStorage.kzRot || '{}') }; } catch { }
function rotInit() {
  const pick = $('#rotPick'); if (!pick) return;
  pick.innerHTML = CARD_DEF.map(([k, nm, ic]) => `<button type="button" data-rk="${k}"><i>${ic}</i>${nm}<b></b></button>`).join('');
  $('#rotIv').value = String(ROT.iv);
  pick.onclick = e => { const b = e.target.closest('[data-rk]'); if (!b) return; const k = b.dataset.rk; ROT.ks = ROT.ks.includes(k) ? ROT.ks.filter(x => x !== k) : [...ROT.ks, k]; rotUi(); };
  $('#rotIv').onchange = () => { ROT.iv = +$('#rotIv').value; rotUi(); };
  $('#rotShape').onclick = e => { const b = e.target.closest('[data-rl]'); if (!b) return; ROT.l = b.dataset.rl; rotUi(); };
  $('#rotPrev').onload = () => setTimeout(rotPost, 250);
  rotUi();
}
function rotPost() { try { const C = {}; CARD_DEF.forEach(([k, nm]) => { const v = cardVal(k); C[k] = v.value ? v : { value: k === 'kaspi' ? '7 775 000 00 00' : 'пример', name: '' }; }); $('#rotPrev').contentWindow.postMessage({ kzCards: C }, location.origin); } catch { } }
function rotUi() {
  try { localStorage.kzRot = JSON.stringify(ROT); } catch { }
  document.querySelectorAll('#rotPick [data-rk]').forEach(b => { const i = ROT.ks.indexOf(b.dataset.rk); b.classList.toggle('on', i >= 0); b.querySelector('b').textContent = i >= 0 ? i + 1 : ''; });
  document.querySelectorAll('#rotShape [data-rl]').forEach(b => b.classList.toggle('on', b.dataset.rl === ROT.l));
  const q = '&k=' + (ROT.ks.join(',') || 'kaspi') + '&iv=' + ROT.iv + (ROT.l === 'tall' ? '&l=tall' : '');
  const inp = $('#rot_w'), sz = (inp.value.match(/&s=\d+/) || [''])[0];
  inp.value = ME.urls.widgets.card + q + sz;
  const src = ME.urls.widgets.card + q + '&demo'; if ($('#rotPrev').getAttribute('src') !== src) $('#rotPrev').src = src;
}
function cardShape(k, l, init) {
  try { localStorage['kzShape_' + k] = l; } catch { }
  document.querySelectorAll(`[data-shape="${k}"] [data-l]`).forEach(b => b.classList.toggle('on', b.dataset.l === l));
  const inp = $('#cardUrl_' + k), f = document.querySelector(`[data-pv="${k}"]`);
  inp.value = inp.value.replace(/&l=\w+/, '') + (l === 'tall' ? '&l=tall' : '');
  const src = f.src.replace(/&l=\w+/, '') + (l === 'tall' ? '&l=tall' : ''); if (f.src !== src) f.src = src;
}
function cardVal(k) { const r = document.querySelector(`[data-ck="${k}"]`), pr = r.querySelector('[data-f=promo]'); return { value: r.querySelector('[data-f=value]').value.trim(), name: r.querySelector('[data-f=name]').value.trim(), ...(pr ? { promo: pr.value.trim() } : {}) }; }
function cardPost(k) { try { document.querySelector(`[data-pv="${k}"]`).contentWindow.postMessage({ kzCard: cardVal(k).value ? cardVal(k) : { value: 'Пример', name: '' } }, location.origin); } catch { } }

function themePickers() {
  $$('select[data-themes]').forEach(sel => {
    sel.style.display = 'none';
    let grid = sel.nextElementSibling;
    if (!grid || !grid.classList.contains('themes')) { grid = document.createElement('div'); grid.className = 'themes'; sel.after(grid); }
    const draw = () => {
      grid.innerHTML = ME.themes.map(t => { const c = THEME_COLORS[t] || THEME_COLORS.default; const locked = !ME.plan.shop && t !== 'default';
        return `<div class="th ${sel.value === t ? 'on' : ''} ${locked ? 'locked' : ''}" data-t="${t}"><div class="pv"><i style="background:${c[0]};color:${c[1]};border:1px solid ${c[2]}">Донат <span style="color:${c[3]}">1 000 ₸</span></i><u style="background:linear-gradient(90deg,${c[2]},${c[3]})"></u></div><div class="nm">${c[4]}</div></div>`; }).join('');
    };
    draw();
    grid.onclick = e => { const th = e.target.closest('.th'); if (!th) return; if (th.classList.contains('locked')) return toast('Темы доступны с тарифа Lite — раздел «Тариф»', true); sel.value = th.dataset.t; draw(); sel.dispatchEvent(new Event('change', { bubbles: true })); };
    sel._draw = draw;
  });
}

function toast(msg, err) { const t = $('#toast'); t.textContent = msg; t.className = 'toast show' + (err ? ' err' : ''); clearTimeout(t._t); t._t = setTimeout(() => t.className = 'toast', 3200); }
async function api(url, opts = {}) {
  const r = await fetch(url, { ...opts, headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) }, body: opts.body && typeof opts.body !== 'string' && !(opts.body instanceof Blob) ? JSON.stringify(opts.body) : opts.body });
  if (r.status === 401) { location.href = '/#login'; throw new Error('Требуется вход'); }
  if (r.status === 403) { const j = await r.clone().json().catch(() => ({})); if (j.verify) { location.href = '/#verify'; throw new Error('Подтвердите email'); } }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Ошибка сервера');
  return j;
}
window.kzToast = (m, e) => toast(m, e); window.kzApi = (u, o) => api(u, o);
const val = (id, v) => { const el = $('#' + id); if (!el) return; if (v === undefined) return el.type === 'checkbox' ? el.checked : el.type === 'number' ? +el.value : el.value; if (el.type === 'checkbox') el.checked = !!v; else el.value = v ?? ''; };

// ---------- навигация ----------
function route() {
  const id = (location.hash || '#home').slice(1);
  // каждый виджет — отдельный пункт меню (#w-top, #w-goal …), все живут на странице «Виджеты»
  const pg = id.startsWith('w-') ? 'widgets' : id;
  if (pg === 'widgets' && window.kzWShow) kzWShow(id.startsWith('w-') ? id.slice(2) : 'links');
  $$('.page').forEach(p => p.classList.toggle('on', p.id === 'p-' + pg));
  if (pg === 'alerts') setTimeout(() => { try { alAsk(); } catch { } }, 700);
  if (!$('#p-' + pg)) $('#p-home').classList.add('on');
  $$('.menu a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
  $('aside').classList.remove('open');
  if (id === 'donations') loadDonations();
  // блок «Стиль алерта» один и тот же: на главной и в «Алерты и озвучка»
  { const card = $('#alertStyles'), slot = id === 'alerts' ? $('#asSlotAlerts') : $('#asSlotHome'); if (card && slot && card.previousElementSibling !== slot) slot.after(card); }
  if (id === 'devices') loadIngest();
  if (id === 'billing') loadPayments();
  if (id === 'files') loadFiles();
  scrollTo(0, 0);
}
addEventListener('hashchange', route);

// ---------- загрузка профиля ----------
async function load() {
  ME = await api('/api/me'); window.KZME = ME; CAPBG = ME.settings.alerts.cap_bg || 'none'; setTimeout(() => { try { capBgUi(); } catch { } }, 0); setTimeout(() => { try { muteAllUi(); } catch { } }, 0);
  // режим «админ настраивает кабинет пользователя»
  if (ME.imp && !document.getElementById('impBar')) {
    const b = document.createElement('div'); b.id = 'impBar';
    b.innerHTML = `🛡️ Вы настраиваете кабинет <b>@${esc(ME.nick)}</b> как админ — все изменения сохраняются у этого пользователя <button type="button" id="impBack">← Вернуться в админку</button>`;
    document.body.prepend(b); document.body.classList.add('imp');
    $('#impBack').onclick = async () => { try { const r = await api('/api/admin/return', { method: 'POST', body: {} }); location.href = r.relogin ? '/#login' : '/admin'; } catch (e) { location.href = '/admin'; } };
  }
  FILES = await api('/api/files');
  render();
}
function render() {
  const s = ME.settings, p = ME.plan;
  $('#nickH').textContent = ME.nick;
  $('#adminLink').style.display = ME.is_admin ? '' : 'none';
  $('#pageLinkBtn').href = ME.urls.page;
  val('ingestUrl', ME.urls.ingest); val('iosUrl', ME.urls.ingest + '?via=ios'); iwQr();
  $('#stToday').textContent = fmt(ME.stats.today); $('#stMonth').textContent = fmt(ME.stats.month);
  renderStatsTiles();
  const until = ME.is_admin ? 'владелец · без срока' : ME.plan.id !== 'free' ? `до ${new Date(ME.plan_until).toLocaleDateString('ru-RU')}` : 'бесплатно';
  $('#sidePlan').innerHTML = `<div class="muted">Тариф</div><b>${p.name}</b>${ME.vip ? ' <span class="tag ok">VIP</span>' : ''}<div class="muted">${until}</div><a href="#billing" class="btn btn-ghost btn-sm" style="margin-top:10px;width:100%">${p.id === 'pro' ? 'Продлить' : 'Улучшить'}</a>`;
  // замки
  $$('[data-need]').forEach(l => l.style.display = p[l.dataset.need] ? 'none' : '');
  // темы
  $$('[data-themes]').forEach(sel => sel.innerHTML = ME.themes.map(t => `<option value="${t}">${t}</option>`).join(''));
  fillFileSelects();
  // алерты
  const a = s.alerts;
  $('#durMax').textContent = `(до ${p.maxDuration})`; $('#a_duration').max = p.maxDuration;
  ['duration', 'volume', 'min_alert', 'min_tts', 'tts_rate', 'theme'].forEach(k => val('a_' + k, a[k]));
  val('a_gif', a.gif); val('a_sound', a.sound);
  ['show_msg', 'tts'].forEach(k => val('a_' + k, a[k])); val('a_typing', a.typing !== false);
  VOICESEL = a.tts_voice || 'dmitry'; VSET = new Set((a.tts_voices || []).filter(v => VOICE_LIST.some(x => x[0] === v))); VMIX = VSET.size > 1; voicePicker(); vidAmounts(); anList(); fcInit(); cardsInit();
  if (!$('#tVoice').options.length) $('#tVoice').innerHTML = `<option value="">🎲 Как в настройках озвучки</option>` + VOICE_LIST.map(([id, nm, ds]) => `<option value="${id}">${nm} — ${ds}</option>`).join('');
  val('tVoice', VMIX ? '' : VOICESEL); alertStyles();
  val('c_words', s.censor.words); val('c_strip_links', s.censor.strip_links);
  listEdit('#nicksList', Object.entries(s.nicks || {}).map(([k, v]) => ({ k, v })), [['k', 'Имя в Kaspi'], ['v', 'Ник']]);
  listEdit('#varList', a.variations || [], [['amount', 'Сумма', 'number'], ['gif', 'Гифка (URL)', 'file:image,video'], ['sound', 'Звук (URL)', 'file:audio'], ['text', 'Подпись']]);
  // виджеты
  const names = { alerts: '🔔 Алерты', top_day: '🏆 ТОП за день', top_month: '🏆 ТОП за месяц', top_all: '🏆 ТОП за всё время', goal: '🎯 Цель сбора', roulette: '🎰 Рулетка', media: '🎵 Музыка и видео', info: 'ℹ️ Info-виджет', timer: '⏱ Таймер', faceit: '🎮 FACEIT', card: '🏦 Виджет банка (Kaspi)', lastdon: '💬 Последний донат' };
  const need = { alerts: null, top: null, top_day: null, top_month: null, top_all: null, goal: null, roulette: 'roulette', media: null, info: null, timer: null, lastdon: 'shop' };
  const badge = k => !need[k] ? '<span class="wb free">Бесплатно</span>' : `<span class="wb lite">Lite</span>`;
  $('#wlinks').innerHTML = Object.keys(names).filter(k => ME.urls.widgets[k]).map(k => [k, ME.urls.widgets[k]]).map(([k, u]) => { if (k === 'card') u += '&k=kaspi'; const locked = need[k] && !p[need[k]];
    const cfg = { alerts: '#alerts', top: '#w-top', top_day: '#w-top', top_month: '#w-top', top_all: '#w-top', goal: '#w-goal', roulette: '#roulette', media: '#media', info: '#w-info', timer: '#w-timer', faceit: '#faceit', card: '#w-cards', lastdon: '#w-lastdon' }[k];
    return `<div class="wlink ${locked ? 'locked' : ''}"><h4><span>${names[k]} ${badge(k)}</span><span style="display:flex;gap:6px">${cfg ? `<a class="btn btn-ghost btn-sm" href="${cfg}">⚙ Настроить</a>` : ''}${locked ? '<a class="btn btn-ghost btn-sm" href="#billing">🔒 Подключить Lite</a>' : `<a class="btn btn-ghost btn-sm" href="${u}" target="_blank">Открыть ↗</a>`}</span></h4><div class="copy-row"><input readonly value="${u}" id="w_${k}"><button class="btn btn-ghost btn-sm" data-copy="w_${k}">Копировать</button></div></div>`; }).join('');
  val('t_period', s.top.period); val('t_count', s.top.count); val('t_theme', s.top.theme);
  adUi('t_ad', s.top.ad); adUi('g_ad', s.goal.ad);
  val('t_title', s.top.title); val('t_size', s.top.size); val('t_radius', s.top.radius); val('t_opacity', s.top.opacity);
  val('t_lb', s.top.lb || ''); val('t_ft', s.top.ft || ''); val('t_bg', s.top.bg || ''); val('t_bgall', !!s.top.bgall); TROW.row = s.top.row || ''; TROW.tx = s.top.rowtx || ''; topCustUi();
  TOPSEL = { style: s.top.style || 'classic', font: s.top.font || 'manrope' }; window.__topPrev = TOPSEL.style; topPickers();
  if (document.getElementById('topLinks')) $('#topLinks').innerHTML = [['day', '🏆 ТОП за день', 'обнуляется каждый день в 00:00'], ['month', '🏆 ТОП за месяц', 'с 1-го числа месяца'], ['all', '🏆 ТОП за всё время', 'никогда не обнуляется']].map(([k, nm, ds]) => `<div class="tl"><div class="tl-h"><b>${nm}</b><span>${ds}</span></div><div class="copy-row"><input readonly id="w_top_${k}" value="${ME.urls.widgets['top_' + k]}"><button class="btn btn-primary btn-sm" data-copy="w_top_${k}">Копировать</button><a class="btn btn-ghost btn-sm" href="${ME.urls.widgets['top_' + k]}" target="_blank">↗</a></div></div>`).join('');
  if (!$('#topFrame').src) { $('#topFrame').onload = () => setTimeout(postTop, 400); $('#topFrame').src = ME.urls.widgets.top + '&demo'; } else postTop();
  val('g_title', s.goal.title); val('g_target', s.goal.target); val('g_base', s.goal.base); val('g_theme', s.goal.theme);
  val('g_bg', s.goal.bg || ''); GOALSEL = s.goal.style || 'classic'; goalPickers();
  try { window.cstRender && cstRender(); } catch (e) { console.error('cstats', e); }
  if (!$('#goalFrame').src) { $('#goalFrame').onload = () => setTimeout(postGoal, 400); $('#goalFrame').src = ME.urls.widgets.goal + '&demo'; } else postGoal();
  listEdit('#infoList', (s.info.lines || []).map(v => ({ v })), [['v', 'Текст строки']]);
  val('i_label', s.info.label || 'INFO'); val('i_dir', s.info.dir || 'right'); val('i_speed', s.info.speed || 'normal'); val('i_show_last', s.info.show_last !== false); val('i_theme', s.info.theme); val('i_tstyle', s.info.tstyle || 'plate'); val('i_font', s.info.font || 'unbounded'); val('i_align', s.info.align || 'center'); val('i_hold', String(s.info.hold || 5)); infoMode(s.info.mode || 'marquee');
  if (!$('#infoFrame').src) { $('#infoFrame').onload = () => setTimeout(postInfo, 300); $('#infoFrame').src = ME.urls.widgets.info + '&demo'; } else postInfo();
  val('tm_sec', s.timer.sec_per_100); val('tm_theme', s.timer.theme);
  // рулетка
  val('r_enabled', s.roulette.enabled); val('r_sound', s.roulette.sound === true); val('r_min', s.roulette.min); val('r_style', s.roulette.style);
  listEdit('#taskList', s.roulette.tasks.map(v => ({ v })), [['v', 'Задание']]);
  // медиа
  val('m_enabled', s.media.enabled); val('m_min', s.media.min); val('m_max', s.media.max_sec); val('m_now', s.media.now !== false); allLink(); val('m_volume', s.media.volume); mVolPct();
  // страница
  const pg = s.page;
  shareBlock(); window.dispatchEvent(new Event('kz:me'));
  // pro
  listEdit('#hkList', s.hotkeys, [['min', 'От, ₸', 'number'], ['max', 'До, ₸ (0 = ∞)', 'number'], ['keys', 'Клавиши, напр. ctrl+shift+1']]);
  listEdit('#whList', s.webhooks.map(v => ({ v })), [['v', 'https://...']]);
  // превью и тесты
  if (!$('#prevFrame').src) { let hid = false; try { hid = localStorage.kzPvHide === '1'; } catch { } if (hid) pvShow(false); else $('#prevFrame').src = ME.urls.widgets.alerts + '&preview'; }
  if (!$('#rFrame').src) $('#rFrame').src = ME.urls.widgets.roulette + '&preview';
  $('#rOpen').href = ME.urls.widgets.roulette; mLaySet(ME.urls.widgets.media); val('mPriceUrl', ME.urls.widgets.mprice || ME.urls.widgets.media.replace('/media.html', '/mprice.html')); if (!$('#mpPrev').src) $('#mpPrev').src = '/w/mprice.html?demo&min=' + (ME.settings ? ME.settings.media.min : 300);
  themePickers();
  // сотрудничество: рекламный виджет
  val('w_promo', ME.urls.widgets.promo); if (!$('#promoFrame').src) $('#promoFrame').src = ME.urls.widgets.promo;
  // тариф
  renderBilling();
  $('#accInfo').innerHTML = `Ник: <b>${esc(ME.nick)}</b><br>Email: ${esc(ME.email)}<br>Баланс: <b>${fmt(ME.balance)}</b> · <a href="#billing" style="color:var(--accent)">пополнить</a><br>Ваш промокод: <b>${esc(ME.promo.mine)}</b> (−20% другу)<br>Оплачено месяцев: ${ME.paid_months}${ME.vip ? ' · VIP' : ' (VIP с 10 месяцев)'}`;
  if (!pg.kaspi && !sessionStorage.kaspiHint) { sessionStorage.kaspiHint = 1; toast('Укажите номер Kaspi: «Личная страница» → «Карты»'); }
}

const SFX = ['Короткий кач', 'Плавный вайб', 'Мягкий грув', 'Тяжёлый бас', 'Медленный бит', 'Чёткий ритм'];
function fillFileSelects() {
  $$('[data-files]').forEach(sel => {
    const types = sel.dataset.files.split(',');
    const cur = sel.value;
    const own = FILES.filter(f => types.some(t => f.mime.startsWith(t))).map(f => `<option value="${f.url}">${esc(f.name)}</option>`).join('');
    const sfx = types.includes('audio') ? `<optgroup label="🔊 Звуки KZStream">${SFX.map((n, i) => `<option value="/sfx/s${i + 1}.mp3">${n}</option>`).join('')}</optgroup>` : '';
    sel.innerHTML = `<option value="">— стандартный —</option>` + sfx + (own ? `<optgroup label="📁 Мои файлы">${own}</optgroup>` : '') + `<option value="__up">＋ Загрузить свой файл…</option>`;
    sel.value = cur;
  });
}

// универсальный редактор списков
function listEdit(sel, items, cols) {
  const box = $(sel); box.innerHTML = ''; box._cols = cols;
  (items.length ? items : []).forEach(it => addRow(box, it));
}
function addRow(box, it = {}) {
  const row = document.createElement('div'); row.className = 'li';
  row.innerHTML = box._cols.map(([k, ph, type]) => {
    if (type && type.startsWith('file:')) {
      const types = type.slice(5).split(',');
      return `<select data-k="${k}" data-upt="${types.join(',')}"><option value="">${ph}</option>${FILES.filter(f => types.some(t => f.mime.startsWith(t))).map(f => `<option value="${f.url}" ${f.url === it[k] ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}<option value="__up">＋ Загрузить свой файл…</option></select>`;
    }
    return `<input data-k="${k}" placeholder="${ph}" ${type === 'number' ? 'type="number"' : ''} value="${esc(it[k] ?? '')}">`;
  }).join('') + `<button class="btn btn-ghost btn-sm" title="Удалить">✕</button>`;
  row.querySelector('button').onclick = () => row.remove();
  box.appendChild(row);
}
const readList = sel => [...$(sel).children].map(r => Object.fromEntries([...r.querySelectorAll('[data-k]')].map(i => [i.dataset.k, i.type === 'number' ? +i.value : i.value])));
[['#addNick', '#nicksList'], ['#addVar', '#varList'], ['#addInfo', '#infoList'], ['#addTask', '#taskList'], ['#addHk', '#hkList'], ['#addWh', '#whList']].forEach(([b, l]) => $(b).onclick = () => addRow($(l)));

// ---------- сохранение ----------
const collectors = {
  alerts: () => ({ alerts: { cap_bg: CAPBG, duration: val('a_duration'), gif: '', sound: '', volume: +val('a_volume'), min_alert: val('a_min_alert'), theme: val('a_theme'),
    show_msg: val('a_show_msg'), typing: val('a_typing'), tts: val('a_tts'), min_tts: val('a_min_tts'), tts_voice: VOICESEL, tts_voices: VMIX ? [...VSET] : [], tts_rate: +val('a_tts_rate'),
    variations: readList('#varList'), ...alertsExtra() } }),
  censor: () => ({ censor: { words: val('c_words'), strip_links: val('c_strip_links') } }),
  nicks: () => ({ nicks: Object.fromEntries(readList('#nicksList').map(r => [r.k, r.v])) }),
  top: () => ({ top: { period: val('t_period'), count: val('t_count'), theme: val('t_theme'), style: TOPSEL.style, font: TOPSEL.font, title: val('t_title'), size: val('t_size'), radius: +val('t_radius'), opacity: +val('t_opacity'), bg: val('t_bg'), lb: val('t_lb'), ft: val('t_ft'), bgall: val('t_bgall'), row: TROW.row, rowtx: TROW.tx, ...(ME.plan.shop ? { ad: val('t_ad') } : {}) } }),
  goal: () => {
    const t = +val('g_target');
    if (!t || t < 1 || t > 2000000) throw new Error('Цель сбора — от 1 до 2 000 000 ₸');
    if (!ME.plan.shop && !goalFree(GOALSEL)) throw new Error('Стиль «' + GOAL_DESIGNS.find(d => d.id === GOALSEL).name + '» доступен с тарифа Lite. Бесплатно: Классика, Неон, Батарейка');
    return { goal: { title: val('g_title'), target: t, base: val('g_base'), theme: val('g_theme'), style: GOALSEL, dream: GDREAM, bg: val('g_bg'), ...(ME.plan.shop ? { ad: val('g_ad') } : {}) } };
  },
  info: () => ({ info: { lines: readList('#infoList').map(r => r.v), interval: 8, label: val('i_label') || 'INFO', dir: val('i_dir'), speed: val('i_speed'), show_last: val('i_show_last'), theme: val('i_theme'), mode: val('i_mode') || 'marquee', hold: +val('i_hold') || 5, tstyle: val('i_tstyle'), font: val('i_font'), align: val('i_align') } }),
  timer: () => ({ timer: { sec_per_100: val('tm_sec'), theme: val('tm_theme') } }),
  roulette: () => ({ roulette: { enabled: val('r_enabled'), sound: val('r_sound'), min: val('r_min'), style: val('r_style'), tasks: readList('#taskList').map(r => r.v) } }),
  media: () => ({ media: { enabled: val('m_enabled'), min: val('m_min'), max_sec: val('m_max'), now: val('m_now'), volume: +val('m_volume') } }),
  stats: () => ({ stats: { list: window.cstList() } }),
  page: () => window.pageCollect(),
  hotkeys: () => ({ hotkeys: readList('#hkList') }),
  webhooks: () => ({ webhooks: readList('#whList').map(r => r.v) }),
};
async function save(section, extra = {}) {
  try {
    const body = collectors[section](); Object.assign(body[section] || body, extra);
    const r = await api('/api/settings', { method: 'PUT', body });
    ME.settings = r.settings;
    if (r.warnings?.length) toast(r.warnings.join('. '), true); else toast('Сохранено ✓');
    render();
  } catch (e) { toast(e.message, true); }
}
document.addEventListener('click', e => {
  const s = e.target.closest('[data-save]'); if (s) save(s.dataset.save);
  const c = e.target.closest('[data-copy]');
  if (c) { const inp = $('#' + c.dataset.copy); inp.select(); navigator.clipboard?.writeText(inp.value).then(() => toast('Скопировано'), () => { document.execCommand('copy'); toast('Скопировано'); }); }
  const tm = e.target.closest('[data-timer]');
  if (tm) api('/api/timer', { method: 'POST', body: { action: tm.dataset.timer, minutes: +$('#tm_min').value } }).then(() => toast('Таймер обновлён')).catch(er => toast(er.message, true));
});
// конструктор ТОПа: выбор дизайна и шрифта, живое превью
$('#t_styles').onclick = e => { const d = e.target.closest('.dz'); if (!d) return; TOPSEL.style = d.dataset.s; if (TOPSEL.style !== (window.__topPrev || '')) { TROW.row = ''; TROW.tx = ''; try { val('t_bg', ''); topCustUi(); } catch { } } window.__topPrev = TOPSEL.style; topPickers(); postTop(); if (d.classList.contains('locked')) toast('Это предпросмотр. Чтобы включить дизайн в эфире, подключите Lite', true); };
$('#t_fonts').onclick = e => { const b = e.target.closest('button'); if (!b) return; TOPSEL.font = b.dataset.f; topPickers(); postTop(); if (!ME.plan.shop && b.dataset.f !== 'manrope') toast('Это предпросмотр. Шрифты доступны с тарифа Lite', true); };
['input', 'change'].forEach(ev => $('.topcfg').addEventListener(ev, postTop));
function infoMode(m) {
  val('i_mode', m);
  document.querySelectorAll('#i_modeBox [data-im]').forEach(b => b.classList.toggle('on', b.dataset.im === m));
  $('#i_staticOpts').style.display = m === 'static' ? '' : 'none';
  ['i_label', 'i_dir', 'i_speed'].forEach(id => { const f = $('#' + id).closest('.field'); if (f) f.style.display = m === 'static' || (m === 'flip' && id !== 'i_label') ? 'none' : ''; });
  $('#i_holdF').style.display = m === 'flip' ? '' : 'none';
  $('#infoFrame').style.height = m === 'static' ? '170px' : '82px';
  postInfo();
}
$('#i_modeBox').addEventListener('click', e => { const b = e.target.closest('[data-im]'); if (b) infoMode(b.dataset.im); });
['i_tstyle', 'i_font', 'i_align'].forEach(id => $('#' + id).addEventListener('change', () => postInfo()));
function postInfo() { try { $('#infoFrame').contentWindow.postMessage({ kzInfo: collectors.info().info }, location.origin); } catch { } }
['input', 'change', 'click'].forEach(ev => $('.infocfg').addEventListener(ev, () => setTimeout(postInfo, 50)));
$('#tVoicePlay').onclick = () => { try { voiceAudio?.pause(); } catch { } voiceAudio = new Audio('/api/tts/sample?voice=' + val('tVoice')); vfxD(voiceAudio, val('tVoice')); voiceAudio.play().catch(() => toast('Не удалось воспроизвести', true)); };
$('#asGrid').onclick = e => { const c = e.target.closest('.as'); if (!c) return; const st = ALERT_STYLES.find(x => x.id === c.dataset.as);
  if (!st.free && !ME.plan.shop) return toast('«' + st.name + '» — с тарифа Lite. Раздел «Тариф»', true);
  if (st.id === 'card') { saveAlerts({ layout: 'card', card: ACARD || { ...ACARD_DEF, ...(ME.settings.alerts.card || {}) } }, 'Карточка с фото включена — настройте её ниже 👇'); setTimeout(() => $('#cardCfg').scrollIntoView({ behavior: 'smooth', block: 'center' }), 300); return; }
  if (st.id === 'meme' && !poolUrls().length) {
    toast('Мем-алерт: выберите готовый ролик KZStream или загрузите своё видео 👇');
    ['#libAlerts', '#myAlerts'].forEach(q => { const el = $(q); el.classList.remove('as-flash'); void el.offsetWidth; el.classList.add('as-flash'); });
    $('#myAlerts').scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
  }
  saveAlerts({ layout: st.id }, 'Стиль «' + st.name + '» включён — отправьте тестовый донат'); };
// готовые алерты: при наведении проигрываются без звука
$('#libAlerts').addEventListener('mouseover', e => { const v = e.target.closest('.ma')?.querySelector('video'); if (v) v.play().catch(() => {}); });
$('#libAlerts').addEventListener('mouseout', e => { const v = e.target.closest('.ma')?.querySelector('video'); if (v) { v.pause(); v.currentTime = 0; } });
$('#libAlerts').onclick = e => $('#myAlerts').onclick(e);
$('#fcCheck').onclick = async () => {
  const nick = val('fcNick').trim(); if (!nick) return toast('Введите ник FACEIT', true);
  const b = $('#fcCheck'); b.disabled = true; b.textContent = 'Ищем…';
  try { const r = await api('/api/faceit/link', { method: 'POST', body: { nick } }); ME.settings.faceit.nick = r.player.nick; fcAccount(r.player); toast(`Найден ${r.player.nick} — ELO ${r.player.elo} ✓`); }
  catch (e) { toast(e.message, true); }
  b.disabled = false; b.textContent = 'Проверить';
};
$('#fcNick').addEventListener('keydown', e => { if (e.key === 'Enter') $('#fcCheck').click(); });
$('#fcRefresh').onclick = async () => { try { const r = await api('/api/faceit/me?fresh=1'); fcAccount(r.player); toast('Статистика обновлена ✓'); } catch (e) { toast(e.message, true); } };
$('#fcUnlink').onclick = async () => { if (!confirm('Отвязать аккаунт FACEIT? Виджет перестанет показывать статистику.')) return; await api('/api/faceit/unlink', { method: 'POST', body: {} }); ME.settings.faceit.nick = ''; val('fcNick', ''); fcAccount(null); toast('Отвязано'); };
$('#fcOpts').addEventListener('change', fcPost);
$('#cardsGrid').addEventListener('input', e => { const r = e.target.closest('[data-ck]'); if (r) cardPost(r.dataset.ck); });
$('#cardsSave').onclick = async () => { const cards = Object.fromEntries(CARD_DEF.map(([k]) => [k, cardVal(k)])); try { const r = await api('/api/settings', { method: 'PUT', body: { cards } }); ME.settings = r.settings; toast('Карточки сохранены — виджеты обновятся сами ✓'); } catch (e) { toast(e.message, true); } };
for (const [id, k] of [['#fcStyle', 'style'], ['#fcLayout', 'layout']]) $(id).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; FCL[k] = b.dataset.v; fcLook(); };
$('#fcSave2').onclick = () => $('#fcSave').click();
$('#fcSave').onclick = async () => { try { const r = await api('/api/settings', { method: 'PUT', body: { faceit: { show: fcShow(), ...FCL } } }); ME.settings = r.settings; toast('Сохранено — виджет обновится сам ✓'); } catch (e) { toast(e.message, true); } };
// «Одна ссылка на всё»: выбор виджетов хранится в самой ссылке (и запоминается в браузере)
function allLink(save) {
  const box = document.getElementById('allParts'); if (!box) return;
  const all = [...box.querySelectorAll('input')], sh = document.getElementById('allShape');
  if (!save && !allLink.init) { allLink.init = 1; try { const m = JSON.parse(localStorage.kzAll || 'null'); if (m) { all.forEach(x => x.checked = m.p.includes(x.value)); sh.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.o === m.o)); } } catch { } }
  const rl = all.find(x => x.value === 'roulette'); if (rl && !ME.plan.roulette) { rl.checked = false; rl.disabled = true; rl.parentNode.title = 'Рулетка доступна с тарифа Lite'; }
  const p = all.filter(x => x.checked).map(x => x.value), o = sh.querySelector('.on').dataset.o;
  if (save) try { localStorage.kzAll = JSON.stringify({ p, o }); } catch { }
  const u = ME.urls.widgets.alerts.replace('/w/alerts.html', '/w/all.html') + (p.join() === 'alerts,media' ? '' : '&p=' + (p.join('.') || 'alerts')) + (o ? '&o=' + o : '');
  val('w_all', u); document.getElementById('allOpen').href = u;
}
if (document.getElementById('allParts')) {
  document.getElementById('allParts').addEventListener('change', () => allLink(true));
  document.getElementById('allShape').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; document.querySelectorAll('#allShape button').forEach(x => x.classList.toggle('on', x === b)); allLink(true); });
}
function mVolPct() { const e = document.getElementById('m_volPct'); if (e) e.textContent = Math.round(+val('m_volume') * 100) + '%'; }
if (document.getElementById('m_volume')) $('#m_volume').addEventListener('input', mVolPct);
if (document.getElementById('a_vmix')) $('#a_vmix').onchange = e => {
  if (e.target.checked && !ME.plan.voicesAll) { e.target.checked = false; return toast('Разные голоса — с тарифа Lite', true); }
  VMIX = e.target.checked; if (VMIX && VSET.size < 2) { VSET = new Set([VOICESEL, VOICESEL === 'svetlana' ? 'dmitry' : 'svetlana']); }
  voicePicker(); toast(VMIX ? 'Отметьте голоса — у каждого доната будет случайный из них' : 'Один голос для всех донатов');
};
// «＋ Загрузить свой файл…» в любом списке: загружаем и сразу выбираем
async function kzUpload(accept, multiple) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = accept; inp.multiple = !!multiple; inp.hidden = true; document.body.appendChild(inp);
  const files = await new Promise(r => { inp.onchange = () => r([...inp.files]); inp.oncancel = () => r([]); inp.click(); });
  const urls = [];
  for (const f of files) {
    if (f.size > 8 * 1048576) { toast(f.name + ': больше 8 МБ — сожмите файл', true); continue; }
    try { toast('Загружаем ' + f.name + '…'); const r = await fetch('/api/upload', { method: 'POST', headers: { 'Content-Type': f.type || 'application/octet-stream', 'X-Filename': encodeURIComponent(f.name) }, body: f }).then(r => r.json()); if (r.error) throw new Error(r.error); urls.push(r.url); }
    catch (er) { toast(er.message, true); }
  }
  inp.remove(); if (urls.length) FILES = await api('/api/files');
  return urls;
}
const ACC = t => t.split(',').map(x => x + '/*').join(',');
function vselRefresh() { document.querySelectorAll('#vaList .vsel').forEach(sel => { const cur = sel.value; sel.innerHTML = `<option value="">${sel.options[0].text}</option>` + sndOpts(cur); }); }
document.addEventListener('focusin', e => { if (e.target.tagName === 'SELECT') e.target.dataset.prev = e.target.value; });
document.addEventListener('change', async e => {
  const sel = e.target; if (sel.tagName !== 'SELECT' || sel.value !== '__up') return;
  e.stopImmediatePropagation(); const prev = sel.dataset.prev || ''; sel.value = prev;
  const types = sel.classList.contains('vsel') ? 'audio' : (sel.dataset.files || sel.dataset.upt || 'image,video,audio');
  const [url] = await kzUpload(ACC(types)); if (!url) return;
  fillFileSelects(); vselRefresh();
  document.querySelectorAll('[data-upt]').forEach(x => { const c = x.value, ty = x.dataset.upt.split(','); x.innerHTML = `<option value="">${x.options[0].text}</option>` + FILES.filter(f => ty.some(t => f.mime.startsWith(t))).map(f => `<option value="${f.url}">${esc(f.name)}</option>`).join('') + `<option value="__up">＋ Загрузить свой файл…</option>`; x.value = c; });
  sel.value = url; sel.dispatchEvent(new Event('change', { bubbles: true })); toast('Загружено и выбрано ✓ — не забудьте «Сохранить»');
}, true);
// кнопки на карточке мем-алертов: своё видео/гифка и свой звук
function vaSnap() { return Object.fromEntries([...document.querySelectorAll('#vaList .va')].map(r => [r.dataset.va, { on: r.querySelector('[type=checkbox]').checked, min: r.querySelector('.vmin input').value, snd: r.querySelector('.vsel').value, dur: r.querySelector('.vdur').value, mute: r.querySelector('.vmute')?.classList.contains('off') }])); }
function vaRestore(m) { document.querySelectorAll('#vaList .va').forEach(r => { const x = m[r.dataset.va]; if (!x) return; r.querySelector('[type=checkbox]').checked = x.on; r.classList.toggle('on', x.on); r.querySelector('.vmin input').value = x.min; r.querySelector('.vdur').value = x.dur; const sel = r.querySelector('.vsel'); sel.value = x.snd; const mb = r.querySelector('.vmute'); if (mb) { mb.classList.toggle('off', !!x.mute); mb.textContent = x.mute ? '🔇 Звук видео выкл' : '🔊 Звук видео вкл'; } }); }
if (document.getElementById('vaAddMedia')) $('#vaAddMedia').onclick = async () => {
  const snap = vaSnap(); const urls = await kzUpload('image/*,video/*', true); if (!urls.length) return;
  vidAmounts(); vaRestore(snap); fillFileSelects();
  urls.forEach((u, i) => { const r = document.querySelector(`#vaList .va[data-va="${CSS.escape(u)}"]`); if (!r) return; if (ME.plan.shop || (i === 0 && !Object.values(snap).some(x => x.on))) { r.querySelector('[type=checkbox]').checked = true; r.classList.add('on'); } if (i === 0) r.scrollIntoView({ behavior: 'smooth', block: 'center' }); r.classList.add('as-flash'); });
  try { alertStyles(); } catch { }
  toast(`Добавлено: ${urls.length}. Укажите сумму «от … ₸» и нажмите «Сохранить»`);
};
if (document.getElementById('vaAddSound')) $('#vaAddSound').onclick = async () => {
  const urls = await kzUpload('audio/*', true); if (!urls.length) return;
  vselRefresh(); fillFileSelects();
  toast(`Звук добавлен (${urls.length}) — выберите его у нужного алерта в списке «Свой звук»`);
};
function muteAllUi() { const b = document.getElementById('muteAll'); if (!b) return; const on = !!(ME && ME.settings.alerts.mute_all); b.classList.toggle('on', on); b.textContent = on ? '🔊 Включить звуки' : '🔇 Отключить все звуки'; }
if (document.getElementById('muteAll')) $('#muteAll').onclick = async () => {
  const on = !ME.settings.alerts.mute_all;
  try { await api('/api/settings', { method: 'PUT', body: { alerts: { mute_all: on } } }); ME.settings.alerts.mute_all = on; muteAllUi(); toast(on ? '🔇 Звуки алертов выключены — в эфире будет только озвучка текста' : '🔊 Звуки алертов снова включены'); }
  catch (e) { toast(e.message, true); }
};
let CAPBG = 'none';
function capBgUi() { document.querySelectorAll('#a_capbg [data-cb]').forEach(b => b.classList.toggle('on', b.dataset.cb === CAPBG)); }
if (document.getElementById('a_capbg')) $('#a_capbg').onclick = e => { const b = e.target.closest('[data-cb]'); if (!b) return; CAPBG = b.dataset.cb; capBgUi(); saveAlerts({ cap_bg: CAPBG }, 'Фон подписи: ' + b.textContent.trim() + ' ✓'); };
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-treset]'); if (!b) return;
  const nm = b.textContent.trim(); if (!confirm(`Сбросить «${nm}»? ТОП начнётся с нуля, сами донаты не удаляются.`)) return;
  try { await api('/api/top/reset', { method: 'POST', body: { period: b.dataset.treset } }); toast(`${nm} сброшен ✓`); } catch (er) { toast(er.message, true); }
});
let VA_AU = null;
$('#vaList').addEventListener('click', e => {
  const m = e.target.closest('.vmute'); if (m) { m.classList.toggle('off'); m.textContent = m.classList.contains('off') ? '🔇 Звук видео выкл' : '🔊 Звук видео вкл'; const r = m.closest('.va'); r.querySelector('[type=checkbox]').checked = true; r.classList.add('on');
    // включили звук видео — свой звук выключаем (чтобы не было двойного звука)
    if (!m.classList.contains('off')) { const sl = r.querySelector('.vsel'); if (sl && sl.value) { sl.value = ''; toast('Звук видео включён — свой звук отключён'); } }
    return; }
  const p = e.target.closest('.vplay'); if (p) { const v = p.closest('.va').querySelector('.vsel').value; if (VA_AU) { VA_AU.pause(); VA_AU = null; } if (!v) return toast('Выберите свой звук в списке'); VA_AU = new Audio(v); VA_AU.volume = .8; VA_AU.play().catch(() => { }); }
});
$('#vaList').addEventListener('change', e => { if ((e.target.classList.contains('vsel') || e.target.classList.contains('vdur')) && e.target.value) { const r = e.target.closest('.va'); r.querySelector('[type=checkbox]').checked = true; r.classList.add('on');
  // выбрали свой звук — звук видео выключаем
  if (e.target.classList.contains('vsel') && e.target.value !== '__up') { const mb = r.querySelector('.vmute'); if (mb && !mb.classList.contains('off')) { mb.classList.add('off'); mb.textContent = '🔇 Звук видео выкл'; toast('Свой звук включён — звук видео отключён'); } } } });
$('#vaList').addEventListener('mouseover', e => { const v = e.target.closest('.va')?.querySelector('video'); if (v) v.play().catch(() => {}); });
$('#vaList').addEventListener('mouseout', e => { const v = e.target.closest('.va')?.querySelector('video'); if (v) { v.pause(); } });
$('#vaList').addEventListener('change', e => { const r = e.target.closest('.va'); if (!r) return; if (e.target.type === 'number' && e.target.value !== '') r.querySelector('[type=checkbox]').checked = true; r.classList.toggle('on', r.querySelector('[type=checkbox]').checked); });
if (document.getElementById('vaSave')) $('#vaSave').onclick = () => {
  const pool = [...document.querySelectorAll('#vaList .va')].filter(r => r.querySelector('[type=checkbox]').checked).map(vaRow);
  if (!ME.plan.shop && pool.length > 1) return toast('На Free можно включить 1 видео-алерт. На Lite — сколько угодно, каждое со своей суммой', true);
  saveAlerts({ pool, layout: pool.length ? 'meme' : (ME.settings.alerts.layout === 'meme' ? 'classic' : ME.settings.alerts.layout) }, pool.length ? `Видео-алерты сохранены: ${pool.length} шт.` : 'Видео-алерты выключены');
};
$('#myAlerts').onclick = e => { const m = e.target.closest('.ma'); if (!m) return; let pool = poolObjs();
  pool = pool.some(x => x.url === m.dataset.ma) ? pool.filter(x => x.url !== m.dataset.ma) : (ME.plan.shop ? [...pool, { url: m.dataset.ma, min: 0 }] : [{ url: m.dataset.ma, min: 0 }]);
  saveAlerts({ pool, layout: pool.length ? 'meme' : (ME.settings.alerts.layout === 'meme' ? 'classic' : ME.settings.alerts.layout) }, pool.length ? (pool.length > 1 ? `Мем-алерт: ${pool.length} видео, при донате выпадет случайное` : 'Мем-алерт включён') : 'Убрано'); };
$('#myAlertUp').onchange = async e => { const added = [];
  for (const f of e.target.files) { if (f.size > 8 * 1048576) { toast(f.name + ': больше 8 МБ', true); continue; }
    try { const r = await fetch('/api/upload', { method: 'POST', headers: { 'Content-Type': f.type, 'X-Filename': encodeURIComponent(f.name) }, body: f }).then(r => r.json()); if (r.error) throw new Error(r.error); added.push(r.url); } catch (er) { toast(er.message, true); } }
  e.target.value = ''; if (!added.length) return;
  FILES = await api('/api/files'); fillFileSelects();
  const pool = ME.plan.shop ? [...poolObjs(), ...added.map(url => ({ url, min: 0 }))].slice(0, 30) : [{ url: added[0], min: 0 }];
  saveAlerts({ pool, layout: 'meme' }, 'Загружено и включено как мем-алерт ✓'); };
$('#shareNative').onclick = async () => { const url = ME.urls.page;
  if (navigator.share) { try { await navigator.share({ title: 'Донат через Kaspi', text: 'Поддержать меня донатом через Kaspi', url }); } catch { } }
  else { navigator.clipboard?.writeText(url); toast('Ссылка скопирована — вставьте её куда нужно'); } };
$('#shareQrDl').onclick = () => { const a = document.createElement('a'); a.download = `KZStream-QR-${ME.nick}.png`; a.href = $('#shareQr').toDataURL('image/png'); a.click(); };
document.addEventListener('change', async e => {
  const inp = e.target.closest('[data-up]'); if (!inp || !inp.files[0]) return;
  const f = inp.files[0]; inp.value = '';
  if (!/^image\//.test(f.type)) return toast('Нужна картинка: JPG, PNG, GIF или WEBP', true);
  if (f.size > 8 * 1048576) return toast('Картинка больше 8 МБ', true);
  try {
    toast('Загружаем…');
    const r = await fetch('/api/upload', { method: 'POST', headers: { 'Content-Type': f.type, 'X-Filename': encodeURIComponent(f.name) }, body: f }).then(r => r.json());
    if (r.error) throw new Error(r.error);
    FILES = await api('/api/files'); fillFileSelects();
    if (inp.dataset.upsave) { val(inp.dataset.up, r.url); topCustUi(); postTop(); goalBgUi(); postGoal(); save(inp.dataset.upsave); return; }

  } catch (er) { toast(er.message, true); }
});
document.addEventListener('click', e => { const u = e.target.closest('[data-unset]'); if (!u) return; val(u.dataset.unset, ''); if (u.dataset.unsave) { topCustUi(); postTop(); goalBgUi(); postGoal(); save(u.dataset.unsave); return; } });
$('#goalReset').onclick = () => { if (!confirm('Сбросить прогресс цели? Собранная сумма начнётся с нуля (донаты не удаляются).')) return; save('goal', { reset: true }); postGoal({ kzGoalReset: 1 }); };
$('#g_dreams').onclick = e => { const b = e.target.closest('[data-dr]'); if (!b) return; GDREAM = b.dataset.dr; goalPickers(); postGoal(); $('#goalSaved').textContent = '● Не сохранено'; $('#goalSaved').style.color = '#ffc84a'; };
$('#g_styles').onclick = e => { const d = e.target.closest('.gs'); if (!d) return; GOALSEL = d.dataset.g; goalPickers(); postGoal(); if (!ME.plan.shop && !goalFree(GOALSEL)) toast('Это предпросмотр. Стиль включится в эфире с тарифом Lite', true); };
['g_title', 'g_target', 'g_base', 'g_theme'].forEach(id => ['input', 'change'].forEach(ev => $('#' + id).addEventListener(ev, () => { postGoal(); goalDirty(); })));
$('#goalTest').onclick = () => { const a = [500, 1000, 2000, 5000, 10000][Math.floor(Math.random() * 5)]; postGoal({ kzGoalBump: a }); toast('Превью: +' + fmt(a) + ' (в эфир не отправляется)'); };
// голоса: выбор и прослушивание
$('#a_voices').onclick = e => {
  const pl = e.target.closest('[data-play]');
  if (pl) { e.stopPropagation(); try { voiceAudio?.pause(); } catch { } pl.textContent = '…'; voiceAudio = new Audio('/api/tts/sample?voice=' + pl.dataset.play); vfxD(voiceAudio, pl.dataset.play, +val('a_tts_rate') || 1); voiceAudio.onended = voiceAudio.onerror = () => { pl.textContent = '▶'; }; voiceAudio.onplaying = () => { pl.textContent = '■'; }; voiceAudio.play().catch(() => { pl.textContent = '▶'; toast('Не удалось воспроизвести', true); }); return; }
  const v = e.target.closest('.vc'); if (!v) return;
  if (!ME.plan.voicesAll && !FREE_VOICES.includes(v.dataset.v)) return toast('Этот голос — с тарифа Lite. Бесплатно: первые 8 голосов. Прослушать можно кнопкой ▶', true);
  if (VMIX) { const id = v.dataset.v; if (VSET.has(id)) { if (VSET.size <= 2) return toast('Для «разных голосов» нужно минимум 2 голоса', true); VSET.delete(id); } else VSET.add(id);
    if (!VSET.has(VOICESEL)) VOICESEL = [...VSET][0]; voicePicker(); return toast(`Голосов в разбросе: ${VSET.size} — нажмите «Сохранить»`); }
  VOICESEL = v.dataset.v; voicePicker(); toast('Голос выбран — нажмите «Сохранить» вверху страницы');
};

// ---------- тестовый донат ----------
$('#tSend').onclick = async () => {
  try { await api('/api/donations/test', { method: 'POST', body: { name: val('tName'), amount: +val('tAmount'), message: val('tMsg'), voice: val('tVoice') } }); toast('Тестовый донат отправлен в эфир'); }
  catch (e) { toast(e.message, true); }
};

// звук превью — только на сайте; выбор запоминается
let pvOn = (() => { try { return localStorage.kzPvSound === '1'; } catch { return false; } })();
function pvSound(on, user) {
  pvOn = on; try { localStorage.kzPvSound = on ? '1' : '0'; } catch { }
  const w = $('#prevFrame').contentWindow;
  try { if (on && user) w.KZunlock?.(); w.postMessage({ kzMute: !on }, location.origin); } catch { }
  $('#pvSound').textContent = on ? '🔊 Звук включён' : '🔇 Звук выключен';
  $('#tSound').textContent = on ? '🔇 Выключить звук в превью' : '🔊 Включить звук в превью';
  $('#pvSound').classList.toggle('on', on);
}
$('#tSound').onclick = $('#pvSound').onclick = () => { pvSound(!pvOn, true); toast(pvOn ? 'Звук в превью включён (только на сайте)' : 'Звук в превью выключен — в эфире звук остаётся'); };
// скрыть превью — только на сайте (в эфире ничего не меняется)
function pvShow(show) {
  try { localStorage.kzPvHide = show ? '0' : '1'; } catch { }
  $('#pvBox').classList.toggle('hide', !show); $('#pvOff').classList.toggle('hide', show);
  $('#pvHide').textContent = show ? '🙈 Скрыть превью' : '👁 Показать превью';
  const f = $('#prevFrame');
  if (!show) f.src = 'about:blank'; else if (!f.src || f.src === 'about:blank') f.src = ME.urls.widgets.alerts + '&preview';
}
$('#pvHide').onclick = () => { const show = $('#pvBox').classList.contains('hide'); pvShow(show); toast(show ? 'Превью включено' : 'Превью скрыто — только на сайте'); };
$('#prevFrame').addEventListener('load', () => setTimeout(() => pvSound(pvOn, false), 300));
$('#rTest').onclick = async () => { try { const r = await api('/api/test/roulette', { method: 'POST' }); toast('Крутим! Выпадет: ' + r.task); } catch (e) { toast(e.message, true); } };
$('#mTest').onclick = async () => { try { await api('/api/test/media', { method: 'POST', body: { url: val('mTestUrl') } }); toast('Видео добавлено в очередь — откройте плеер'); } catch (e) { toast(e.message, true); } };

// ---------- статистика и сброс тестовых донатов ----------
function renderStatsTiles() {
  const st = ME.stats;
  $('#stToday').textContent = fmt(st.today); $('#stMonth').textContent = fmt(st.month); $('#stYear').textContent = fmt(st.year); $('#stCnt').textContent = st.cnt + ' донатов'; window.dispatchEvent(new Event('kz:stats'));
  $('#testInfo').innerHTML = st.tests ? `В статистике <b style="color:var(--text)">${st.tests}</b> тестовых донатов на <b style="color:var(--text)">${fmt(st.tests_sum)}</b>. Настоящие донаты из Kaspi сброс не затронет.` : 'Тестовых донатов нет — в статистике только настоящие донаты.';
  $('#resetTests').disabled = !st.tests;
}
async function reloadStats() { try { const me = await api('/api/me'); ME.stats = me.stats; renderStatsTiles(); } catch { } }
$('#resetTests').onclick = async () => {
  const b = $('#resetTests');
  if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Точно удалить тестовые? Нажмите ещё раз'; setTimeout(() => { delete b.dataset.sure; b.textContent = '🧹 Сбросить тестовые донаты'; }, 4000); return; }
  delete b.dataset.sure; b.textContent = '🧹 Сбросить тестовые донаты';
  try { const r = await api('/api/donations/reset-tests', { method: 'POST' }); toast(`Удалено тестовых донатов: ${r.deleted}`); feed.length = 0; $('#feed').innerHTML = '<div class="muted">Пока пусто.</div>'; await reloadStats(); if (location.hash === '#donations') loadDonations(); }
  catch (e) { toast(e.message, true); }
};

// ---------- лента (SSE) ----------
const feed = [];
function pushFeed(html) { feed.unshift(html); feed.length = Math.min(feed.length, 40); $('#feed').innerHTML = feed.map(h => `<div class="it">${h}</div>`).join(''); }
function connectEvents() {
  const es = new EventSource('/api/events');
  es.addEventListener('donation', e => { const d = JSON.parse(e.data); pushFeed(`<span>💸 <b>${esc(d.name)}</b> ${esc(d.message || '')}</span><b>${fmt(d.amount)}</b>`); clearTimeout(window._st); window._st = setTimeout(reloadStats, 600); });
  es.addEventListener('ingest', e => { const d = JSON.parse(e.data); setTimeout(iwLoad, 800); const r = { matched: '✅ донат', new: '✅ донат', ignored: '— пропущено' }[d.result]; pushFeed(`<span class="muted">📲 ${esc(d.text)}</span><span>${r}</span>`); });
  es.addEventListener('stats', e => { const d = JSON.parse(e.data); renderStats(d); });
}
function renderStats(d) {
  $('#goalNow').textContent = `Собрано: ${fmt(d.goal.sum)} из ${fmt(d.goal.target)}`;
  const t = d.timer; $('#timerNow').textContent = t.left ? new Date(t.left).toISOString().substr(11, 8) + (t.running ? ' (идёт)' : ' (пауза)') : '—';
  const c0 = d.media[0];
  $('#nowPl').classList.toggle('on', !!c0);
  if (c0) $('#nowPl').innerHTML = `<span class="eq"><i></i><i></i><i></i></span><div style="flex:1;min-width:0"><div class="muted" style="font-size:12px">Сейчас играет · заказал(а) ${esc(c0.name)} · ${fmt(c0.amount)}</div><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c0.title || c0.media_url)}</b></div>`;
  const rest = d.media.slice(1);
  $('#mediaQueue').innerHTML = rest.length ? rest.map((m, i) => `<div class="it" style="align-items:center"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${i + 2}. ${esc(m.name)} — <a href="${esc(m.media_url)}" target="_blank" style="color:var(--accent)">${esc(m.title || 'ссылка')}</a></span><span style="display:flex;gap:8px;align-items:center"><b>${fmt(m.amount)}</b><button class="mq-x" data-mrm="${m.id}" title="Убрать из очереди">✕</button></span></div>`).join('') : `<div class="muted">${c0 ? 'Дальше ничего нет' : 'Очередь пуста'}</div>`;
  $('#mediaSkip').disabled = !c0;
}
async function loadState() { try { const st = await api('/api/w/' + ME.token + '/state'); renderStats(st); } catch { } }

// ---------- донаты ----------
async function loadDonations() {
  const list = await api('/api/donations?limit=200');
  $('#donTable').innerHTML = list.map(d => `<tr><td class="muted">${time(d.done_at || d.created_at)}</td><td><span class="dn-name">${esc(d.name || d.sender || '—')}</span> <button class="btn-ed" data-ren="${d.id}" data-nm="${esc(d.name || '')}" title="Изменить имя">✏️</button>${d.orig_name ? `<div class="muted" style="font-size:12px">было: ${esc(d.orig_name)}</div>` : ''}${d.sender && d.sender !== d.name && d.sender !== d.orig_name ? `<div class="muted" style="font-size:12px">Kaspi: ${esc(d.sender)}</div>` : ''}</td><td><b>${fmt(d.amount)}</b></td><td style="max-width:320px">${esc(d.message)}${d.media_url ? ' 🎵' : ''}</td>
    <td>${d.status === 'done' ? `<span class="tag ok">${d.source === 'test' ? 'тест' : 'получен'}</span>` : '<span class="tag">тест</span>'}</td>
    <td style="white-space:nowrap">${d.status === 'done' ? `<button class="btn btn-ghost btn-sm" data-replay="${d.id}">Повторить</button>` : ''} <button class="btn btn-ghost btn-sm" data-del="${d.id}">✕</button></td></tr>`).join('') || '<tr><td colspan="6" class="muted">Донатов пока нет</td></tr>';
}
$('#donTable').onclick = async e => {
  const rn = e.target.closest('[data-ren]');
  if (rn) {
    const v = prompt('Новое имя донатера (поменяется во всех его донатах и в ТОПе).\nОставьте пустым, чтобы вернуть исходное имя:', rn.dataset.nm);
    if (v === null) return;
    try { const r = await api('/api/donations/rename', { method: 'POST', body: { id: +rn.dataset.ren, name: v } }); toast(`Имя изменено на «${r.name}» — донатов: ${r.updated}`); loadDonations(); } catch (er) { toast(er.message, true); }
    return;
  }
  const b = e.target.closest('button'); if (!b) return;
  try {
    if (b.dataset.replay) { await api(`/api/donations/${b.dataset.replay}/replay`, { method: 'POST' }); toast('Алерт показан повторно'); }
    if (b.dataset.confirm) { await api('/api/donations/manual', { method: 'POST', body: { id: +b.dataset.confirm } }); toast('Донат подтверждён'); loadDonations(); }
    if (b.dataset.del) { await api('/api/donations/' + b.dataset.del, { method: 'DELETE' }); loadDonations(); }
  } catch (er) { toast(er.message, true); }
};
$('#skipAlert').onclick = () => api('/api/alerts/skip', { method: 'POST' }).then(() => toast('Алерт пропущен'));
$('#mediaSkip').onclick = () => api('/api/media/skip', { method: 'POST', body: {} }).then(r => toast(r.skipped ? 'Пропущено — включается следующее' : 'Очередь пуста')).catch(e => toast(e.message, true));
document.addEventListener('click', e => { const b = e.target.closest('[data-mrm]'); if (!b) return; api('/api/media/skip', { method: 'POST', body: { id: +b.dataset.mrm } }).then(() => toast('Убрано из очереди')).catch(er => toast(er.message, true)); });
$('#mHere').onclick = () => { const box = $('#mHereBox'), on = box.style.display === 'none'; box.style.display = on ? '' : 'none'; $('#mHereFrame').src = on ? ME.urls.widgets.media : 'about:blank'; $('#mHere').textContent = on ? '■ Выключить плеер здесь' : '▶ Включить плеер здесь'; };

// ---------- подключение ----------
async function loadIngest() {
  iwLoad();
  const l = await api('/api/ingest-log');
  $('#ingestLog').innerHTML = l.map(x => `<tr><td class="muted">${time(x.created_at)}</td><td>${esc(x.text)}</td><td>${x.result === 'ignored' ? '<span class="tag">пропущено</span>' : '<span class="tag ok">донат</span>'}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">Уведомлений ещё не было</td></tr>';
}
// ===== мастер подключения iPhone: шаги загораются зелёным сами =====
let IW = 'sc', IWS = null;
const iwDone = () => { try { return JSON.parse(localStorage.kzIw || '{}'); } catch { return {}; } };
function iwQr() {
  const box = $('#iosQr'); if (!box || box.dataset.ok || typeof qrcode === 'undefined') return;
  try {
    const url = location.origin + '/ios/' + ME.token, qr = qrcode(0, 'M'); qr.addData(url); qr.make();
    box.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0 }); box.dataset.ok = 1;
  } catch { }
}
function iwAgo(t) { if (!t) return ''; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'только что' : m < 60 ? m + ' мин назад' : m < 1440 ? Math.round(m / 60) + ' ч назад' : new Date(t).toLocaleDateString('ru-RU'); }
function iwRender() {
  const d = iwDone(), S = IWS || { seen: {}, app: {}, bt: {} }, seen = S.seen || {}, app = S.app || {};
  const vOk = app.v && app.v.split('.').map(Number).reduce((a, x, i) => a + x * [1e6, 1e3, 1][i], 0) >= 2003006;
  const ok = {
    sc1: d.sc1 || !!seen.ios_sc, sc2: !!seen.ios_page || !!seen.ios_sc, sc3: d.sc3 || !!seen.ios_sc, sc4: !!seen.ios_sc,
    bt1: (app.alive && vOk) || !!seen.bt, bt2: (d.bt2 && !S.bt.noAdapter) || !!seen.bt, bt3: d.bt3 || !!seen.bt, bt4: !!seen.bt,
    pl1: app.alive || !!seen.win, pl2: d.pl2 || !!seen.win, pl3: d.pl3 || !!seen.win, pl4: !!seen.win,
  };
  ['sc', 'bt', 'pl'].forEach(m => { const b = document.querySelector(`.iw-badge[data-ok="${m}"]`); if (b) b.classList.toggle('on', ok[m + '4']); });
  let cnt = 0, cur = null;
  [1, 2, 3, 4].forEach(n => { const id = IW + n, el = document.querySelector(`.iw-st[data-s="${id}"]`); if (!el) return; el.classList.toggle('ok', !!ok[id]); if (ok[id]) cnt++; else if (!cur) cur = el; });
  $$('.iw-st').forEach(x => x.classList.toggle('cur', x === cur));
  $('#iwBar').style.width = cnt * 25 + '%'; $('#iwProgT').textContent = cnt === 4 ? '✓ Всё работает' : `${cnt} из 4`;
  $$('[data-last]').forEach(x => { const t = seen[x.dataset.last]; x.textContent = t ? '✓ Последнее уведомление: ' + iwAgo(t) : ''; });
  $$('[data-app]').forEach(x => x.textContent = app.alive ? `✓ Программа запущена${app.v ? ' · версия ' + app.v : ''}` : '');
  $('#iwNoBt').hidden = !S.bt.noAdapter;
}
async function iwLoad() { try { IWS = await api('/api/my/devstatus'); } catch { } iwRender(); }
$('#iwMethods').onclick = e => { const b = e.target.closest('[data-iw]'); if (!b) return; IW = b.dataset.iw; $$('#iwMethods [data-iw]').forEach(x => x.classList.toggle('on', x === b)); $$('[data-iwp]').forEach(p => p.hidden = p.dataset.iwp !== IW); try { localStorage.kzIwM = IW; } catch { } iwRender(); };
document.addEventListener('click', e => { const b = e.target.closest('[data-iwdone]'); if (!b) return; const d = iwDone(); d[b.dataset.iwdone] = 1; try { localStorage.kzIw = JSON.stringify(d); } catch { } iwRender(); });
try { const m = localStorage.kzIwM; if (m && m !== 'sc') setTimeout(() => document.querySelector(`#iwMethods [data-iw="${m}"]`)?.click(), 0); } catch { }
setInterval(() => { if ($('#p-devices')?.classList.contains('on') || document.querySelector('#p-devices:not([hidden])')?.offsetParent) iwLoad(); }, 8000);
$('#devTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('#devTabs button').forEach(x => x.classList.toggle('on', x === b)); $$('[data-dp]').forEach(p => p.style.display = p.dataset.dp === b.dataset.d ? '' : 'none'); };
$('#resetToken').onclick = async () => { if (!confirmBox()) return; await api('/api/token/reset', { method: 'POST' }); await load(); toast('Ссылка изменена. Обновите её в приложении и в OBS / TikTok LIVE Studio'); };
function confirmBox() { const b = $('#resetToken'); if (b.dataset.sure) { delete b.dataset.sure; b.textContent = 'Сменить'; return true; } b.dataset.sure = 1; b.textContent = 'Точно? Нажмите ещё раз'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Сменить'; }, 4000); return false; }

// ---------- файлы ----------
async function loadFiles() {
  FILES = await api('/api/files'); fillFileSelects();
  const used = ME.storage.used = FILES.reduce((a, f) => a + f.size, 0);
  $('#storageTxt').innerHTML = `Использовано <b>${(used / 1048576).toFixed(1)} МБ</b> из ${(ME.storage.limit / 1048576).toFixed(0)} МБ`;
  $('#storageBar').style.width = Math.min(100, used / ME.storage.limit * 100) + '%';
  $('#fileList').innerHTML = FILES.map(f => `<div class="file">${f.mime.startsWith('image') ? `<img src="${f.url}">` : `<div class="ph">${f.mime.startsWith('audio') ? '🎵' : '🎬'}</div>`}<div class="nm">${esc(f.name)}<div class="muted" style="font-size:12px">${(f.size / 1024).toFixed(0)} КБ</div></div>${f.mime.startsWith('audio') ? `<button class="btn btn-ghost btn-sm" data-play="${f.url}">▶</button>` : ''}<button class="btn btn-ghost btn-sm" data-fdel="${f.id}">✕</button></div>`).join('') || '<div class="muted">Загрузите свои гифки и звуки для алертов.</div>';
}
$('#fileList').onclick = async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.play) new Audio(b.dataset.play).play();
  if (b.dataset.fdel) { await api('/api/files/' + b.dataset.fdel, { method: 'DELETE' }); loadFiles(); }
};
$('#upload').onchange = async e => {
  for (const f of e.target.files) {
    try {
      const r = await fetch('/api/upload', { method: 'POST', headers: { 'Content-Type': f.type, 'X-Filename': encodeURIComponent(f.name) }, body: f });
      const j = await r.json(); if (!r.ok) throw new Error(j.error); toast('Загружено: ' + f.name);
    } catch (er) { toast(er.message, true); }
  }
  e.target.value = ''; loadFiles();
};

// ---------- тариф ----------
function renderBilling() {
  const p = ME.plan;
  $('#curPlan').innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap"><div><div class="muted">Текущий тариф</div><div style="font-family:Montserrat Alternates;font-size:24px">${p.name} ${ME.vip ? '<span class="tag ok">VIP</span>' : ''}</div><div class="muted">${ME.is_admin ? 'Вы владелец сервиса — все функции Pro без срока' : p.id === 'free' ? 'Бесплатно навсегда' : 'Активен до ' + new Date(ME.plan_until).toLocaleString('ru-RU')}</div></div>
    ${p.freezeDays ? `<button class="btn btn-ghost" id="freezeBtn" ${ME.freeze_available ? '' : 'disabled'}>❄️ Заморозить на ${p.freezeDays} дней</button>` : ''}</div>
    <p class="muted" style="margin-top:12px;font-size:13.5px">⭐ VIP: оплатите 10 месяцев — получите +10 дней Pro, ×1.5 хранилища и ранний доступ. Оплачено: ${ME.paid_months}/10.</p>`;
  const fb = $('#freezeBtn'); if (fb) fb.onclick = async () => { try { const r = await api('/api/freeze', { method: 'POST' }); toast(`Подписка продлена на ${r.days} дней`); load(); } catch (e) { toast(e.message, true); } };
  const feat = { free: ['Алерты донатов (до 8 сек)', 'Анимация «Новогодний подарок»', 'Цель сбора', 'Последний донат, таймер, info', 'Заказ музыки 100 раз', 'ТОП донатеров', 'Цензура, личная страница, 10 МБ'], lite: ['Озвучка, темы, ник донатеру', 'Анимации: письмо, сундук, салют', 'Рулетка', 'Ники и темы', 'Музыка/видео 500 раз', 'Заморозка 5 дней, 50 МБ'], pro: ['Всё из Lite без лимитов', 'Продвинутая озвучка', 'Хоткеи, вебхуки', 'Мем-алерты', 'Анимация «Кейс CS2»', 'Заморозка 10 дней, 100 МБ'] };
  $('#plansBox').innerHTML = ME.plans.map(pl => `<div class="plan ${pl.id === p.id ? 'cur' : ''}"><div class="muted">${pl.name}${pl.id === p.id ? ' · текущий' : ''}</div><b>${pl.price ? fmt(pl.price) + '<span class="muted" style="font-size:14px;font-family:Onest"> /мес</span>' : '0 ₸'}</b><ul style="list-style:none;color:#cfd3e3;font-size:14px;display:flex;flex-direction:column;gap:6px">${feat[pl.id].map(f => `<li>✓ ${f}</li>`).join('')}</ul>${pl.price ? `<button class="btn ${pl.id === 'lite' ? 'btn-primary' : 'btn-ghost'}" style="width:100%;margin-top:16px" data-pick="${pl.id}">Выбрать ${pl.name}</button>` : ''}</div>`).join('');
  $$('[data-pick]').forEach(b => b.onclick = () => { val('payPlan', b.dataset.pick); calcPay(); $('#payBox').scrollIntoView({ behavior: 'smooth' }); });
  $('#payPhone').textContent = ME.pay.kaspi; $('#payName').textContent = 'получатель ' + ME.pay.name;
  calcPay();
  // баланс и промокоды
  $('#balNow').textContent = fmt(ME.balance); calcBal();
  val('promoMine', ME.promo.mine); $('#promoCount').textContent = ME.promo.activations;
  $('#promoUse').innerHTML = ME.promo.used
    ? `<div class="tag ${ME.promo.active ? 'ok' : ''}">Активирован код ${esc(ME.promo.used)} — ${ME.promo.active ? 'скидка 20% на следующую оплату тарифа' : 'скидка уже использована'}</div>`
    : `<div class="field"><label>Есть промокод друга?</label><div class="copy-row"><input id="promoIn" placeholder="Ник стримера"><button class="btn btn-primary btn-sm" id="promoGo">Активировать</button></div></div>`;
  const pg = $('#promoGo'); if (pg) pg.onclick = async () => { try { const r = await api('/api/promo', { method: 'POST', body: { code: val('promoIn') } }); toast(`Промокод ${r.code} активирован: −${r.discount}%`); load(); } catch (e) { toast(e.message, true); } };
  $('#copyPayPhone').onclick = () => navigator.clipboard?.writeText(ME.pay.kaspi.replace(/\s/g, '')).then(() => toast('Номер карты скопирован'));
}
function calcBal() { }
// чек: ссылка или файл из галереи
const RC = {};
function rcInit(id) {
  const box = $('#' + id), url = box.querySelector('.rc-url'), fi = box.querySelector('input[type=file]'), fl = box.querySelector('.rc-file');
  const mark = () => box.classList.toggle('ok', !!rcVal(id));
  url.oninput = mark;
  fi.onchange = async () => {
    const f = fi.files[0]; fi.value = ''; if (!f) return;
    if (f.size > 10 * 1048576) return toast('Файл больше 10 МБ', true);
    fl.hidden = false; fl.innerHTML = '⏳ Загружаем…';
    try {
      const r = await fetch('/api/pay/receipt', { method: 'POST', headers: { 'Content-Type': f.type || 'image/jpeg' }, body: f }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Ошибка'); return j; });
      RC[id] = r.url;
      fl.innerHTML = `${/^image\//.test(f.type) ? `<img src="${r.url}">` : '📄'}<span>✓ ${esc(f.name).slice(0, 40)}</span><button type="button" class="btn btn-ghost btn-sm">✕</button>`;
      fl.querySelector('button').onclick = () => { RC[id] = ''; fl.hidden = true; mark(); };
    } catch (e) { fl.hidden = true; toast(e.message, true); }
    mark();
  };
}
const rcVal = id => RC[id] || ($('#' + id).querySelector('.rc-url').value || '').trim();
function rcReset(id) { RC[id] = ''; const b = $('#' + id); b.querySelector('.rc-url').value = ''; b.querySelector('.rc-file').hidden = true; b.classList.remove('ok'); }
function rcNeed(id) { const v = rcVal(id); if (!v) { toast('Прикрепите чек: ссылку или фото из галереи', true); $('#' + id).scrollIntoView({ behavior: 'smooth', block: 'center' }); return null; } if (!RC[id] && !/^https?:\/\//i.test(v)) { toast('Ссылка на чек должна начинаться с https://', true); return null; } return v; }
rcInit('balRc'); rcInit('payRc');
$('#balAmount').oninput = calcBal;
$('#balSend').onclick = async () => { const receipt = rcNeed('balRc'); if (!receipt) return; try { await api('/api/pay', { method: 'POST', body: { kind: 'balance', amount: +val('balAmount'), receipt } }); toast('Заявка на пополнение отправлена. Ожидайте подтверждения'); rcReset('balRc'); loadPayments(); } catch (e) { toast(e.message, true); } };
$('#payBal').onclick = async () => { try { const r = await api('/api/pay/balance', { method: 'POST', body: { plan: val('payPlan'), months: +val('payMonths') } }); toast('Тариф оплачен с баланса! Остаток: ' + fmt(r.balance)); load(); } catch (e) { toast(e.message, true); } };
function calcPay() {
  const pl = ME.plans.find(x => x.id === val('payPlan')), full = pl.price * +val('payMonths');
  const sum = ME.promo.active ? Math.round(full * (100 - ME.promo.discount) / 100) : full;
  $('#payAmount').innerHTML = ME.promo.active ? `${fmt(sum)} <s class="muted" style="font-size:16px">${fmt(full)}</s>` : fmt(sum);
  $('#payPromo').textContent = ME.promo.active ? `🎟 Промокод ${ME.promo.used}: −${ME.promo.discount}%` : '';
  $('#payBal').textContent = `💰 Оплатить с баланса (${fmt(ME.balance)})`;
}
$('#payPlan').onchange = calcPay; $('#payMonths').onchange = calcPay;
$('#paySend').onclick = async () => { const receipt = rcNeed('payRc'); if (!receipt) return; try { await api('/api/pay', { method: 'POST', body: { plan: val('payPlan'), months: +val('payMonths'), comment: val('payComment'), receipt } }); toast('Заявка отправлена. Ожидайте подтверждения'); rcReset('payRc'); loadPayments(); } catch (e) { toast(e.message, true); } };
async function loadPayments() {
  const l = await api('/api/payments');
  $('#payHist').innerHTML = l.map(x => `<tr><td class="muted">${time(x.created_at)}</td><td>${x.kind === 'balance' ? '💰 Пополнение баланса' : x.plan.toUpperCase() + ' × ' + x.months + ' мес' + (x.promo ? ' · −20% ' + esc(x.promo) : '')}</td><td>${fmt(x.amount)}</td><td>${{ pending: '<span class="tag wait">на проверке</span>', approved: '<span class="tag ok">подтверждена</span>', rejected: '<span class="tag no">отклонена</span>' }[x.status]}</td></tr>`).join('') || '<tr><td class="muted">Заявок нет</td></tr>';
}

// ---------- аккаунт ----------
$('#logout').onclick = async () => { await api('/api/logout', { method: 'POST' }); location.href = '/'; };
$('#pwSave').onclick = async () => { try { await api('/api/password', { method: 'POST', body: { old: val('pwOld'), new: val('pwNew') } }); toast('Пароль изменён'); val('pwOld', ''); val('pwNew', ''); } catch (e) { toast(e.message, true); } };

load().then(() => { route(); connectEvents(); loadState(); }).catch(e => toast(e.message, true));
// ---------- размер каждого виджета: выбор рядом с его ссылкой (хранится в ссылке &s=) ----------
const SIZES = [50, 75, 100, 125, 150, 200];
function sizePickers() {
  document.querySelectorAll('input[readonly]').forEach(inp => {
    if (inp.id === 'w_all' || !/\/w\/[\w-]+\.html\?t=/.test(inp.value) || inp.dataset.sz) return;
    inp.dataset.sz = 1;
    let saved = 100; try { saved = +localStorage['kzSz_' + inp.id] || 100; } catch { }
    const sel = document.createElement('select'); sel.className = 'sz-pick'; sel.title = 'Размер виджета';
    sel.innerHTML = SIZES.map(v => `<option value="${v}" ${v === saved ? 'selected' : ''}>${v}%</option>`).join('');
    const apply = () => { const v = +sel.value, base = inp.value.replace(/&s=\d+/, ''); inp.value = v === 100 ? base : base + '&s=' + v; try { localStorage['kzSz_' + inp.id] = v; } catch { } };
    sel.onchange = () => { apply(); toast(`Размер ${sel.value}% — скопируйте ссылку заново и вставьте в OBS / TikTok LIVE Studio`); };
    inp.after(sel); apply();
  });
}
setInterval(sizePickers, 1500);
})();

// виджеты: разделы-ярлыки, чтобы не листать всё подряд
(function () {
  const bar = document.getElementById('wtabs'); if (!bar) return;
  function show(t) {
    if (!document.querySelector(`[data-wsec="${t}"]`)) t = 'links';
    bar.querySelectorAll('[data-wt]').forEach(b => b.classList.toggle('on', b.dataset.wt === t));
    document.querySelectorAll('[data-wsec]').forEach(el => el.classList.toggle('wh', el.dataset.wsec !== t));
    // превью в скрытых разделах подстраиваются заново, когда раздел открыли
    setTimeout(() => { try { fitPreviews(); } catch { } document.querySelectorAll(`[data-wsec="${t}"] iframe`).forEach(f => { try { f.contentWindow.dispatchEvent(new Event('resize')); } catch { } }); }, 60);
  }
  bar.addEventListener('click', e => { const b = e.target.closest('[data-wt]'); if (b) { show(b.dataset.wt); bar.scrollIntoView({ block: 'nearest' }); } });
  const TITLES = { links: 'Все ссылки виджетов', top: 'ТОП донатеров', goal: 'Цель сбора', stats: 'Кастомная статистика', lastdon: 'Последний донат', info: 'Info-виджет', timer: 'Таймер', cards: 'Карточки: банки и соцсети' };
  // кнопка «Сохранить» всегда вверху (липкая): нажимает кнопку сохранения открытого виджета
  const saveBtn = t => document.querySelector(`[data-wsec="${t}"] [data-save], [data-wsec="${t}"] #cardsSave`);
  const ws = document.getElementById('wSave');
  if (ws) ws.onclick = () => { const b = saveBtn(ws.dataset.t); if (b) b.click(); };
  window.kzWShow = t => { show(t); const h = document.getElementById('wTitle'); if (h) h.textContent = TITLES[t] || TITLES.links; if (ws) { ws.dataset.t = t; ws.hidden = !saveBtn(t); } };
  show('links');
})();

// вид плеера музыки: видео или плашка
let mLay = ''; try { mLay = localStorage.getItem('kz_mlay') || ''; } catch { }
let mBase = '';
function mLaySet(base) {
  if (base) mBase = base; if (!mBase) return;
  const u = mBase + (mLay ? '&l=' + mLay : ''), q = s => document.querySelector(s);
  q('#mOpen').href = u; q('#mPlayerUrl').value = u;
  document.querySelectorAll('#mLay button').forEach(b => b.classList.toggle('on', b.dataset.ml === mLay));
  const pv = q('#mLayPrev'); pv.style.display = mLay ? '' : 'none'; const ps = '/w/media.html?demo&l=bar'; if (mLay && !pv.src.endsWith(ps)) pv.src = ps;
}
document.addEventListener('click', e => { const b = e.target.closest('#mLay [data-ml]'); if (!b) return; mLay = b.dataset.ml; try { localStorage.setItem('kz_mlay', mLay); } catch { } mLaySet(); });
// превью плашки «Музыка — цена» меняется сразу, пока вводят сумму
document.addEventListener('input', e => { if (e.target.id !== 'm_min') return; const v = Math.max(1, Math.round(+e.target.value || 0)); const f = document.getElementById('mpPrev'); clearTimeout(f._t); f._t = setTimeout(() => { f.src = '/w/mprice.html?demo&min=' + v; }, 300); });

// ---------- ТОП: своё фото фона и цвета строк ----------
var TROW = { row: '', tx: '' };
const ROW_COLORS = ['#c0142a', '#ff3b5c', '#ff7a1a', '#ffb800', '#2bd67b', '#00b3a4', '#2f8cff', '#7c5cff', '#c13cff', '#ff4fa3', '#1b1d26', '#ffffff'];
const TX_COLORS = ['#ffffff', '#111111', '#ffd23f', '#25f4ee'];
function topCustUi() {
  const q = s => document.querySelector(s); if (!q('#t_rows')) return;
  q('#t_rows').innerHTML = '<button type="button" class="def ' + (!TROW.row ? 'on' : '') + '" data-rc="">Как в дизайне</button>' + ROW_COLORS.map(c => `<button type="button" data-rc="${c}" class="${TROW.row === c ? 'on' : ''}" style="background:${c}"></button>`).join('');
  q('#t_txs').innerHTML = '<button type="button" class="def ' + (!TROW.tx ? 'on' : '') + '" data-tc="">Авто</button>' + TX_COLORS.map(c => `<button type="button" data-tc="${c}" class="${TROW.tx === c ? 'on' : ''}" style="background:${c}"></button>`).join('');
  if (TROW.row) q('#t_row').value = TROW.row;
  for (const [i, p] of [['#t_lb', '#tlbPrev'], ['#t_ft', '#tftPrev']]) { const u = q(i).value, x = q(p); x.style.background = u ? `center/cover no-repeat url("${u}")` : ''; x.querySelector('span').style.display = u ? 'none' : ''; }
  const b = q('#t_bg').value, pv = q('#tbgPrev');
  pv.style.background = b ? `center/cover no-repeat url("${b}")` : ''; pv.querySelector('span').style.display = b ? 'none' : '';
}
document.addEventListener('click', e => {
  const r = e.target.closest('#t_rows [data-rc]'), t = e.target.closest('#t_txs [data-tc]');
  if (r) { TROW.row = r.dataset.rc; topCustUi(); window.postTop && window.postTop(); }
  if (t) { TROW.tx = t.dataset.tc; topCustUi(); window.postTop && window.postTop(); }
  if (e.target.id === 't_rowReset') { TROW.row = ''; topCustUi(); window.postTop && window.postTop(); }
});
document.addEventListener('input', e => { if (e.target.id === 't_row') { TROW.row = e.target.value; topCustUi(); window.postTop && window.postTop(); } });
document.addEventListener('change', e => { if (e.target.id === 't_bgall') window.postTop && window.postTop(); });

// ---------- виджет «Последний донат» ----------
const LD_COLORS = ['ffa01c', 'ff3b5c', '2bd67b', '2f8cff', '7c5cff', 'ff4fa3', 'ffd23f', '25f4ee'];
let LD = { c: 'ffa01c', th: '', f: '', m: '', n: 6 }; try { LD = { ...LD, ...JSON.parse(localStorage.kzLd || '{}') }; } catch { }
function ldUi() {
  const q = s => document.querySelector(s); const ME = window.KZME; if (!q('#ldCols') || !ME || !ME.urls || !ME.urls.widgets.lastdon) return;
  q('#ldCols').innerHTML = LD_COLORS.map(c => `<button type="button" data-ldc="${c}" class="${LD.c === c ? 'on' : ''}" style="background:#${c}"></button>`).join('');
  document.querySelectorAll('#ldTh [data-th]').forEach(b => b.classList.toggle('on', b.dataset.th === LD.th));
  document.querySelectorAll('#ldMode [data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === (LD.m || '')));
  q('#ldNw').hidden = LD.m !== 'today'; q('#ldN').value = LD.n || 6; q('#ldNv').textContent = LD.n || 6;
  q('#ldPrev').style.height = LD.m === 'today' ? Math.min(620, 70 + (LD.n || 6) * 62) + 'px' : '160px';
  const LDF = [['', 'Montserrat Alternates', 'Montserrat Alternates'], ['montserrat', 'Montserrat', 'Montserrat'], ['oswald', 'Oswald', 'Oswald'], ['rubik', 'Rubik', 'Rubik'], ['inter', 'Inter', 'Inter'], ['russo', 'Exo 2', '"Exo 2"'], ['comfortaa', 'Comfortaa', 'Comfortaa'], ['pacifico', 'Pacifico', 'Pacifico'], ['pixel', 'Пиксель', '"Press Start 2P"'], ['manrope', 'Onest', 'Onest']];
  q('#ldFonts').innerHTML = LDF.map(([k, n, ff]) => `<button type="button" data-ldf="${k}" class="${LD.f === k ? 'on' : ''}" style="font-family:${ff.replace(/"/g, "'")}">${n}</button>`).join('');
  const extra = (LD.c !== 'ffa01c' ? '&c=' + LD.c : '') + (LD.th ? '&th=' + LD.th : '') + (LD.f ? '&f=' + LD.f : '') + (LD.m === 'today' ? '&m=today' + ((LD.n || 6) !== 6 ? '&n=' + LD.n : '') : '');
  const inp = q('#ld_w'), sz = (inp.value.match(/&s=\d+/) || [''])[0];
  inp.value = ME.urls.widgets.lastdon + extra + sz;
  // превью — ваш настоящий последний донат (обновляется сам, когда придёт новый)
  const pv = ME.urls.widgets.lastdon + extra + '&preview'; if (q('#ldPrev').src !== pv) q('#ldPrev').src = pv;
  try { localStorage.kzLd = JSON.stringify(LD); } catch { }
}
document.addEventListener('click', e => {
  const c = e.target.closest('#ldCols [data-ldc]'), t = e.target.closest('#ldTh [data-th]');
  if (c) { LD.c = c.dataset.ldc; ldUi(); } if (t) { LD.th = t.dataset.th; ldUi(); }
  const ff = e.target.closest('#ldFonts [data-ldf]'); if (ff) { LD.f = ff.dataset.ldf; ldUi(); }
  const md = e.target.closest('#ldMode [data-m]'); if (md) { LD.m = md.dataset.m; ldUi(); }
});
setInterval(() => { const i = document.querySelector('#ld_w'); if (i && !i.value) ldUi(); }, 1000);
document.addEventListener('input', e => { if (e.target.id === 'ldN') { LD.n = +e.target.value; ldUi(); } });

// ---------- реферальная программа (вкладка «Аккаунт») ----------
function refUi() {
  const ME = window.KZME, q = s => document.querySelector(s); if (!ME || !ME.referral || !q('#refLink')) return;
  const R = ME.referral, link = location.origin + '/?ref=' + encodeURIComponent(ME.nick);
  if (q('#refLink').value !== link) q('#refLink').value = link;
  q('#refHint').textContent = `Делитесь ссылкой со стримерами. Кто зарегистрируется по ней, получит скидку −${R.off}% на первую оплату тарифа, а вам на баланс придёт ${R.pct}% от каждой его оплаты тарифа. Баланс можно тратить на тарифы.`;
  q('#refCount').textContent = R.count; q('#refPaid').textContent = R.paid; q('#refEarn').textContent = (R.earned || 0).toLocaleString('ru-RU') + ' ₸';
  q('#refList').innerHTML = R.list.length ? R.list.map(x => `<span class="${x.paid ? 'p' : ''}">${x.paid ? '✅' : '👤'} ${String(x.nick).replace(/</g, '')}</span>`).join('') : '<span class="muted" style="background:none">Пока никого — отправьте ссылку друзьям-стримерам</span>';
}
setInterval(refUi, 1500);

// прослушать выбранный звук алерта
(() => {
  const sel = document.getElementById('a_sound'); if (!sel) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-ghost btn-sm'; b.textContent = '▶ Прослушать'; b.style.marginTop = '6px';
  let au = null;
  b.onclick = () => { if (au) { au.pause(); au = null; b.textContent = '▶ Прослушать'; return; } if (!sel.value) return (window.kzToast || alert)('Выбран стандартный звук — включите «Тест алерта», чтобы услышать'); au = new Audio(sel.value); au.volume = 0.8; au.play().catch(() => { }); b.textContent = '⏹ Стоп'; au.onended = () => { au = null; b.textContent = '▶ Прослушать'; }; };
  sel.addEventListener('change', () => { if (au) { au.pause(); au = null; b.textContent = '▶ Прослушать'; } });
  sel.parentElement.appendChild(b);
})();
