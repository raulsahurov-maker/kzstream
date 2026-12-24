// Раздел «Кастомная статистика»: до 8 своих виджетов в стилях ТОПа (ссылка /w/top.html?...&c=<id>)
(() => {
  const el = id => document.getElementById(id), E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PER = [['day', 'за сегодня'], ['month', 'за месяц'], ['all', 'за всё время']];
  const KINDS = [['text', '✍️ Свой текст'], ...[['sum', 'Собрано'], ['cnt', 'Сколько донатов'], ['max', 'Самый большой донат'], ['top', 'Лучший донатер']].flatMap(([k, n]) => PER.map(([p, pn]) => [`${k}_${p}`, `${n} ${pn}`]))];
  const SAMPLE = { sum: '45\u00a0000\u00a0₸', cnt: '37', max: '15\u00a0000\u00a0₸', top: 'Али А.' };
  const SUG = { auto: ['ТОП ДНЯ', 'ТОП НЕДЕЛИ', 'ТОП МЕСЯЦА', 'ТОП ЗА ВСЁ ВРЕМЯ', 'КОРОЛИ СТРИМА', 'ЛЕГЕНДЫ КАНАЛА'], manual: ['СТАТИСТИКА', 'СЕГОДНЯ НА СТРИМЕ', 'МОИ РЕКОРДЫ', 'СЧЁТ МАТЧЕЙ'] };
  let L = [], cur = '', dirty = false;
  const X = () => L.find(x => x.id === cur);
  const post = () => { const x = X(); if (!x) return; try { el('cstFrame').contentWindow.postMessage({ kzTop: { lb: '', ft: '', ...x, rows: undefined }, kzRows: x.mode === 'manual' ? x.rows.map(r => ({ name: r.name, val: r.kind === 'text' ? r.value : SAMPLE[r.kind.split('_')[0]] })) : null }, location.origin); } catch { } };
  const mark = v => { dirty = v; el('cstDirty').textContent = v ? '● Не сохранено' : '✓ Сохранено'; el('cstDirty').style.color = v ? '#ffc84a' : '#3ee6c4'; };
  const ch = () => { mark(true); post(); };
  const PT = { day: 'ТОП ДНЯ', week: 'ТОП НЕДЕЛИ', month: 'ТОП МЕСЯЦА', all: 'ТОП ЗА ВСЁ ВРЕМЯ' };
  const name = (x, i) => x.title || (x.mode === 'manual' ? 'СТАТИСТИКА' : PT[x.period]) || `Виджет ${i + 1}`;
  const tabs = () => { el('cstTabs').innerHTML = L.length ? L.map((x, i) => `<button type="button" data-ct="${x.id}" class="${x.id === cur ? 'on' : ''}">${E(name(x, i))}</button>`).join('') + (L.length < 8 ? [['day', 'ТОП дня'], ['month', 'ТОП месяца'], ['all', 'ТОП за всё время'], ['manual', 'Свои строки']].map(([k, n]) => `<button type="button" class="add" data-cadd="${k}">＋ ${n}</button>`).join('') : '') : ''; };
  const rows = () => { el('cstRows').innerHTML = X().rows.map((r, i) => `<div class="cst-r ${r.kind === 'text' ? '' : 'auto'}" data-i="${i}"><input data-f="name" maxlength="40" placeholder="Название, например: Побед" value="${E(r.name)}"><select data-f="kind">${KINDS.map(([k, n]) => `<option value="${k}" ${k === r.kind ? 'selected' : ''}>${n}</option>`).join('')}</select>${r.kind === 'text' ? `<input data-f="value" maxlength="30" placeholder="Значение, например: 12" value="${E(r.value)}">` : ''}<button type="button" class="x" title="Удалить строку" aria-label="Удалить строку">✕</button></div>`).join(''); el('cstRowAdd').hidden = X().rows.length >= 10; };
  const looks = () => {
    const x = X(), lock = !KZD.ME.plan.shop;
    el('cstStyles').innerHTML = KZD.TOP_DESIGNS.map(d => { const free = KZD.TOP_FREE_D.includes(d.id); return `<div class="dz ${x.style === d.id ? 'on' : ''} ${lock && !free ? 'locked' : ''}" data-s="${d.id}"><div class="pv pvimg"><img src="/img/top/pv/${d.id}.webp?v=5" alt="" loading="lazy"></div><div class="nm">${d.name} <i class="${free ? 'tfree">Бесплатно' : 'tlite">Lite'}</i></div></div>`; }).join('');
    el('cstFonts').innerHTML = KZD.TOP_FONTS.map(([id, nm]) => `<button type="button" class="${x.font === id ? 'on' : ''}" data-f="${id}" style="font-family:${KZD.FONT_CSS[id]},sans-serif">${nm}${lock && id !== 'manrope' ? ' 🔒' : ''}</button>`).join('');
    const sw = (k, list, def) => `<button type="button" class="def ${!x[k] ? 'on' : ''}" data-c="">${def}</button>` + list.map(c => `<button type="button" data-c="${c}" class="${x[k] === c ? 'on' : ''}" style="background:${c}" aria-label="${c}"></button>`).join('');
    el('cstRow').innerHTML = sw('row', ROW_COLORS, 'Как в стиле'); el('cstTx').innerHTML = sw('rowtx', TX_COLORS, 'Авто');
    el('cstThemeF').style.display = x.style === 'classic' ? '' : 'none';
    el('cstBg').style.background = x.bg ? `center/cover no-repeat url("${x.bg}")` : ''; el('cstBg').querySelector('span').style.display = x.bg ? 'none' : '';
  };
  const mode = () => {
    const x = X(); el('cstMode').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === x.mode));
    el('cstAuto').hidden = x.mode === 'manual'; el('cstManual').hidden = x.mode !== 'manual';
    el('cstSug').innerHTML = SUG[x.mode].map(t => `<button type="button">${t}</button>`).join(''); rows();
  };
  const FIELDS = ['title', 'period', 'count', 'nums', 'theme', 'size', 'opacity', 'bgall'];
  function fill() {
    const x = X(); el('cstEmpty').hidden = !!L.length; el('cstEd').hidden = !x; tabs(); if (!x) return;
    for (const f of FIELDS) { const i = el('cst_' + f); if (i.type === 'checkbox') i.checked = !!x[f]; else i.value = x[f]; }
    mode(); looks();
    el('cst_url').value = KZD.ME.urls.widgets.top + '&c=' + x.id;
    const fr = el('cstFrame'); if (!fr.src) { fr.onload = () => setTimeout(post, 400); fr.src = KZD.ME.urls.widgets.top + '&demo'; } else post();
    setTimeout(() => { try { KZD.fit(); } catch { } }, 30);
  }
  window.cstList = () => L;
  window.cstRender = () => { // после загрузки кабинета и после каждого сохранения; несохранённые правки не трогаем
    const saved = JSON.parse(JSON.stringify((KZD.ME.settings.stats || {}).list || []));
    if (dirty && !saving) return;
    saving = false; L = saved; if (!X()) cur = L[0] ? L[0].id : ''; fill(); mark(false);
  };
  let saving = false;
  const doSave = () => { saving = true; return Promise.resolve(KZD.save('stats')).finally(() => { saving = false; }); };
  el('cstCard').addEventListener('click', async e => {
    const q = s => e.target.closest(s); let t;
    if (q('[data-save]')) { saving = true; setTimeout(() => { saving = false; }, 15000); return; } // само сохранение — общий обработчик [data-save]
    if ((t = q('[data-ct]'))) { cur = t.dataset.ct; fill(); return; }
    if ((t = q('[data-cadd]'))) {
      const k = t.dataset.cadd, kinds = k === 'three' ? ['day', 'month', 'all'] : [k]; let first = '';
      for (const m of kinds) {
        if (L.length >= 8) break;
        const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => (b % 36).toString(36)).join(''), man = m === 'manual'; first = first || id;
        L.push({ id, title: man ? 'СТАТИСТИКА' : PT[m], mode: man ? 'manual' : 'auto', period: man ? 'day' : m, count: 5, nums: !man, style: 'classic', font: 'manrope', theme: 'default', size: 'md', radius: 16, opacity: 0.9, bg: '', bgall: false, row: '', rowtx: '',
          rows: [{ name: 'Собрано сегодня', kind: 'sum_day', value: '' }, { name: 'Донатов сегодня', kind: 'cnt_day', value: '' }, { name: 'Побед', kind: 'text', value: '0' }] });
      }
      if (!first) return; cur = first;
      await doSave(); return;
    }
    if (!X()) return;
    if (q('#cstDel')) { if (!confirm(`Удалить виджет «${name(X(), 0)}»? Его ссылка перестанет работать.`)) return; L = L.filter(x => x.id !== cur); cur = L[0] ? L[0].id : ''; await doSave(); return; }
    if ((t = q('#cstSug button'))) { X().title = el('cst_title').value = t.textContent; tabs(); return ch(); }
    if ((t = q('#cstMode [data-m]'))) { X().mode = t.dataset.m; mode(); tabs(); return ch(); }
    if (q('#cstRowAdd')) { X().rows.push({ name: '', kind: 'text', value: '' }); rows(); return ch(); }
    if ((t = q('.cst-r .x'))) { X().rows.splice(+t.parentElement.dataset.i, 1); rows(); return ch(); }
    if ((t = q('#cstStyles .dz'))) { X().style = t.dataset.s; looks(); if (t.classList.contains('locked')) KZD.toast('Это предпросмотр. Стиль доступен с тарифа Lite', true); return ch(); }
    if ((t = q('#cstFonts [data-f]'))) { X().font = t.dataset.f; looks(); if (!KZD.ME.plan.shop && t.dataset.f !== 'manrope') KZD.toast('Это предпросмотр. Шрифты доступны с тарифа Lite', true); return ch(); }
    if ((t = q('#cstRow [data-c]'))) { X().row = t.dataset.c; looks(); return ch(); }
    if ((t = q('#cstTx [data-c]'))) { X().rowtx = t.dataset.c; looks(); return ch(); }
    if (q('#cstBgUp')) { const x = X(), [u] = await KZD.upload('image/*'); if (u) { x.bg = u; looks(); ch(); } return; }
    if (q('#cstBgDel')) { X().bg = ''; looks(); return ch(); }
  });
  const onIn = e => {
    const x = X(), i = e.target; if (!x) return;
    const r = i.closest('.cst-r');
    if (r) { const o = x.rows[+r.dataset.i]; o[i.dataset.f] = i.value; if (i.dataset.f === 'kind') rows(); return ch(); }
    const f = (i.id || '').replace(/^cst_/, ''); if (!FIELDS.includes(f)) return;
    x[f] = i.type === 'checkbox' ? i.checked : f === 'count' || f === 'opacity' ? +i.value : i.value;
    if (f === 'period' && Object.values(PT).includes(x.title)) x.title = el('cst_title').value = PT[x.period]; // готовый заголовок меняется вместе с периодом
    if (f === 'title' || f === 'period') tabs(); ch();
  };
  el('cstCard').addEventListener('input', onIn);
})();
