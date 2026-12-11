// Telegram-бот KZStream: выплаты за просмотры рекламы (роликов с баннером KZStream).
// Токен бота — в переменной окружения TELEGRAM_BOT_TOKEN (Render → Environment). Без токена бот выключен.
// Администратор привязывается командой /admin <код> — код показан в админке сайта.
const crypto = require('crypto');

module.exports = function tgbot(app, { q, admin, siteUrl, owner }) {
  const OWNER = String(owner || '').replace(/^@/, '').toLowerCase();
  const TOKEN = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const kv = { get: k => (q('SELECT v FROM bot_kv WHERE k=?').get(k) || {}).v, set: (k, v) => q('INSERT INTO bot_kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').run(k, String(v)) };
  if (!kv.get('admin_code')) kv.set('admin_code', crypto.randomBytes(4).toString('hex'));

  const TIERS = [[5000, 700], [50000, 9000], [100000, 25000], [1000000, 100000]];
  const fmtN = n => Number(n).toLocaleString('ru-RU').replace(/,/g, ' ');
  const REASONS = [
    'В видео нет баннера KZStream со звуком или он вставлен не по правилам',
    'Просмотров меньше минимума или они не совпадают со статистикой',
    'Нет полной записи экрана со статистикой (нужны все разделы, включая географию)',
    'Видео продвигали рекламой TikTok',
    'За это видео уже была выплата',
    'Просмотры накручены — статистика не похожа на живую аудиторию',
    'У видео плашка «Не попадёт в Рекомендации» — TikTok ограничил показ',
    'В видео упоминаются другие проекты',
    'Нет ссылки на KZstream или хештега #KZstream в описании',
  ];
  const TARIFFS = `💰 <b>Выплаты за просмотры</b>\n\n${TIERS.map(([v, p]) => `• от <b>${fmtN(v)}</b> просмотров — <b>${fmtN(p)} ₸</b>`).join('\n')}\n\nВыплата — по самому большому уровню, которого достиг ролик. Выплаты производятся <b>раз в неделю</b> на Kaspi.`;
  const RULES = `📜 <b>Правила</b>

🎬 <b>Баннер</b>
• В роликах с нарезками стримеров / CS2 и любых других.
• В середине каждой минуты ролика: на 0:30, 1:30, 2:30 и так далее. Ролик короче минуты — в середине.
• Звук баннера обязателен, баннер проигрывается полностью.
• Пока идёт баннер, основной ролик на паузе.
• Прозрачным делать нельзя: непрозрачность 100%.
• Размер не меньше 25% экрана — маленький баннер в углу не подходит.
• Баннер на зелёном фоне — зелёный удаляйте хромакеем.

📷 <b>Ролик</b>
• TikTok, от 10 секунд, любая тематика.
• Видео из картинок не принимаются.
• Подписчиков сколько угодно, хоть 0.
• Ролики только с ваших аккаунтов — принадлежность проверяется по записи статистики.
• В описании обязательно: сайт <b>KZstream.online</b> и хештег <b>#KZstream</b>.

❌ <b>За что выплаты нет</b>
${REASONS.slice(0, 8).map(r => '• ' + r).join('\n')}

💸 Выплаты — <b>каждую неделю</b>, после проверки администратором.`;

  const MENU = { keyboard: [[{ text: '💸 Вывести деньги' }, { text: '🎬 Баннер' }], [{ text: '💰 Выплаты' }, { text: '📜 Правила' }], [{ text: '📋 Мои заявки' }]], resize_keyboard: true };
  const api = async (m, body) => {
    try {
      const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${m}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}), signal: AbortSignal.timeout(65000) });
      return await r.json();
    } catch (e) { return { ok: false, description: e.message }; }
  };
  const send = (chat, text, extra = {}) => api('sendMessage', { chat_id: chat, text, parse_mode: 'HTML', disable_web_page_preview: true, ...extra });
  const STATE = new Map(); // tg_id -> { step, url, tier, video }
  const urlKey = u => { const m = String(u).match(/video\/(\d+)/); return m ? 'v' + m[1] : String(u).toLowerCase().replace(/[?#].*$/, '').replace(/\/$/, ''); };
  const esc = s => String(s || '').replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
  const adminId = () => +kv.get('admin_id') || 0;
  let BOT_NAME = '';

  async function sendBanner(chat) {
    const r = await api('sendVideo', { chat_id: chat, video: siteUrl() + '/media/banner_green.mp4', supports_streaming: true,
      caption: '🎬 Баннер KZStream на зелёном фоне.\nЗелёный удалите хромакеем (Chroma Key) в CapCut/монтажке. Вставляйте со звуком, на всю длину, не меньше 25% экрана, в середине каждой минуты ролика.' });
    if (!r.ok) await send(chat, `🎬 Баннер: ${siteUrl()}/media/banner_green.mp4`);
  }
  async function claimCard(c) {
    const st = { new: '🕓 на проверке', approved: '✅ одобрена — ждёт выплаты', paid: '💸 выплачено', rejected: '❌ отклонена' }[c.status] || c.status;
    return `Заявка <b>#${c.id}</b> · ${st}\n🔗 ${esc(c.url)}\n👁 от ${fmtN(c.tier)} просмотров → <b>${fmtN(c.payout)} ₸</b>${c.reason ? `\nПричина: ${esc(c.reason)}` : ''}`;
  }
  async function notifyAdmin(c) {
    const a = adminId(); if (!a) return;
    if (c.video_msg) await api('copyMessage', { chat_id: a, from_chat_id: c.tg_id, message_id: c.video_msg });
    await send(a, `🆕 <b>Заявка #${c.id}</b> от ${esc(c.tg_user)}\n🔗 ${esc(c.url)}\n👁 заявлено: от ${fmtN(c.tier)} просмотров → <b>${fmtN(c.payout)} ₸</b>\n💳 Kaspi: <code>${esc(c.kaspi)}</code>`, {
      reply_markup: { inline_keyboard: [[{ text: '✅ Одобрить', callback_data: `ok:${c.id}` }, { text: '❌ Отклонить', callback_data: `no:${c.id}` }], [{ text: '💸 Выплачено', callback_data: `paid:${c.id}` }]] } });
  }

  async function onMessage(m) {
    const chat = m.chat.id, uid = m.from.id, text = (m.text || '').trim(), uname = m.from.username ? '@' + m.from.username : (m.from.first_name || 'user') + ` (id ${uid})`;
    if (m.chat.type !== 'private') return;
    // владелец сервиса (Telegram из PAY_TELEGRAM) становится администратором бота автоматически
    if (!adminId() && OWNER && String(m.from.username || '').toLowerCase() === OWNER) { kv.set('admin_id', uid); await send(chat, '✅ Вы администратор бота KZStream. Сюда будут приходить заявки на выплату с кнопками «Одобрить / Отклонить / Выплачено».\n/claims — заявки на проверке'); }
    const ad = text.match(/^\/admin\s+(\S+)/);
    if (ad) { if (ad[1] === kv.get('admin_code')) { kv.set('admin_id', uid); return send(chat, '✅ Вы администратор бота. Сюда будут приходить заявки на выплату.\n/claims — заявки на проверке'); } return send(chat, 'Неверный код.'); }
    if (text === '/claims' && uid === adminId()) {
      const L = q(`SELECT * FROM earn_claims WHERE status IN ('new','approved') ORDER BY id LIMIT 30`).all();
      if (!L.length) return send(chat, 'Заявок на проверке нет.');
      for (const c of L) await notifyAdmin(c); return;
    }
    const S = STATE.get(uid);
    if (text === '/start' || text === '/menu' || /^отмена$/i.test(text) || text === '❌ Отмена') {
      STATE.delete(uid);
      return send(chat, `👋 Привет! Это бот <b>KZStream</b> — платим за просмотры роликов с нашим баннером.\n\n1️⃣ Возьмите баннер (кнопка «🎬 Баннер») и вставьте его в свой TikTok-ролик по правилам.\n2️⃣ В описании укажите <b>KZstream.online</b> и <b>#KZstream</b>.\n3️⃣ Набрали просмотры — нажмите «💸 Вывести деньги».\n\n${TARIFFS}`, { reply_markup: MENU });
    }
    if (text === '🎬 Баннер' || text === '/banner') return sendBanner(chat);
    if (text === '💰 Выплаты') return send(chat, TARIFFS, { reply_markup: MENU });
    if (text === '📜 Правила' || text === '/rules') return send(chat, RULES, { reply_markup: MENU });
    if (text === '📋 Мои заявки') {
      const L = q('SELECT * FROM earn_claims WHERE tg_id=? ORDER BY id DESC LIMIT 10').all(uid);
      if (!L.length) return send(chat, 'У вас пока нет заявок. Нажмите «💸 Вывести деньги».', { reply_markup: MENU });
      return send(chat, (await Promise.all(L.map(claimCard))).join('\n\n'), { reply_markup: MENU });
    }
    if (text === '💸 Вывести деньги' || text === '/withdraw') {
      const open = q(`SELECT COUNT(*) c FROM earn_claims WHERE tg_id=? AND status='new'`).get(uid).c;
      if (open >= 5) return send(chat, 'У вас уже 5 заявок на проверке — дождитесь решения.');
      STATE.set(uid, { step: 'url' });
      return send(chat, '🔗 Шаг 1 из 4. Пришлите <b>ссылку на ролик</b> в TikTok.', { reply_markup: { keyboard: [[{ text: '❌ Отмена' }]], resize_keyboard: true } });
    }
    if (!S) return send(chat, 'Выберите действие в меню 👇', { reply_markup: MENU });

    if (S.step === 'url') {
      const u = (text.match(/https?:\/\/\S*tiktok\.com\/\S+/i) || [])[0];
      if (!u) return send(chat, 'Это не похоже на ссылку TikTok. Пришлите ссылку вида https://www.tiktok.com/@ник/video/… или https://vt.tiktok.com/…');
      if (q(`SELECT id FROM earn_claims WHERE url_key=? AND status IN ('new','approved','paid')`).get(urlKey(u))) { STATE.delete(uid); return send(chat, '❌ По этому ролику уже есть заявка или выплата.', { reply_markup: MENU }); }
      S.url = u; S.step = 'tier';
      return send(chat, '👁 Шаг 2 из 4. Сколько просмотров набрал ролик?', { reply_markup: { inline_keyboard: TIERS.map(([v, p]) => [{ text: `от ${fmtN(v)} → ${fmtN(p)} ₸`, callback_data: `tier:${v}` }]) } });
    }
    if (S.step === 'tier') return send(chat, 'Выберите количество просмотров кнопкой выше ☝️');
    if (S.step === 'video') {
      const v = m.video || (m.document && /^video\//.test(m.document.mime_type || '') ? m.document : null);
      if (!v) return send(chat, '📹 Нужна именно <b>видеозапись экрана</b> статистики ролика (все разделы, включая географию по странам). Пришлите видео.');
      S.video = m.message_id; S.step = 'kaspi';
      return send(chat, '💳 Шаг 4 из 4. Номер телефона Kaspi для выплаты и имя получателя.\nНапример: <code>+7 701 123 45 67 Арсен Б.</code>');
    }
    if (S.step === 'kaspi') {
      const digits = text.replace(/\D/g, '');
      if (digits.length < 10) return send(chat, 'Укажите номер Kaspi (телефон) и имя, например: +7 701 123 45 67 Арсен Б.');
      const payout = (TIERS.find(t => t[0] === S.tier) || [0, 0])[1];
      const r = q(`INSERT INTO earn_claims(tg_id,tg_user,url,url_key,tier,payout,kaspi,video_msg,status,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)`)
        .run(uid, uname, S.url, urlKey(S.url), S.tier, payout, text.slice(0, 120), S.video, 'new', Date.now());
      STATE.delete(uid);
      const c = q('SELECT * FROM earn_claims WHERE id=?').get(Number(r.lastInsertRowid));
      await send(chat, `✅ Заявка <b>#${c.id}</b> отправлена на проверку.\nСумма: <b>${fmtN(payout)} ₸</b> (от ${fmtN(S.tier)} просмотров).\n\nВыплаты производятся раз в неделю. Мы напишем вам здесь, когда проверим.`, { reply_markup: MENU });
      return notifyAdmin(c);
    }
  }

  async function onCallback(cb) {
    const uid = cb.from.id, d = cb.data || '', chat = cb.message && cb.message.chat.id;
    await api('answerCallbackQuery', { callback_query_id: cb.id });
    const S = STATE.get(uid);
    if (d.startsWith('tier:') && S && S.step === 'tier') {
      S.tier = +d.slice(5); S.step = 'video';
      return send(chat, `📹 Шаг 3 из 4. Пришлите <b>запись экрана</b> со статистикой этого ролика в TikTok: все разделы, <b>включая географию по странам</b>. По записи проверяется, что ролик ваш.`);
    }
    if (uid !== adminId()) return;
    const [act, idS, rIdx] = d.split(':'), c = q('SELECT * FROM earn_claims WHERE id=?').get(+idS); if (!c) return;
    const done = (st, reason = '') => { q('UPDATE earn_claims SET status=?, reason=?, decided_at=? WHERE id=?').run(st, reason, Date.now(), c.id); };
    if (act === 'ok') { done('approved'); await send(c.tg_id, `✅ Заявка #${c.id} одобрена! <b>${fmtN(c.payout)} ₸</b> придут на Kaspi в ближайшую еженедельную выплату.`); return send(chat, `#${c.id} одобрена ✅ — после перевода нажмите «💸 Выплачено».`, { reply_markup: { inline_keyboard: [[{ text: '💸 Выплачено', callback_data: `paid:${c.id}` }]] } }); }
    if (act === 'paid') { done('paid'); await send(c.tg_id, `💸 Выплата по заявке #${c.id}: <b>${fmtN(c.payout)} ₸</b> отправлена на Kaspi. Спасибо, что с KZStream!`); return send(chat, `#${c.id} отмечена как выплаченная 💸`); }
    if (act === 'no') return send(chat, `Причина отказа по #${c.id}:`, { reply_markup: { inline_keyboard: REASONS.map((r, i) => [{ text: r.slice(0, 60), callback_data: `rej:${c.id}:${i}` }]) } });
    if (act === 'rej') { const r = REASONS[+rIdx] || 'Не по правилам'; done('rejected', r); await send(c.tg_id, `❌ Заявка #${c.id} отклонена.\nПричина: ${r}\n\nПравила — кнопка «📜 Правила».`); return send(chat, `#${c.id} отклонена: ${r}`); }
  }

  let offset = 0, running = false;
  async function loop() {
    if (running) return; running = true;
    const me = await api('getMe'); if (me.ok) { BOT_NAME = me.result.username; kv.set('bot_name', BOT_NAME); console.log('Telegram-бот @' + BOT_NAME + ' запущен'); }
    await api('deleteWebhook', {});
    await api('setMyCommands', { commands: [{ command: 'start', description: 'Меню' }, { command: 'withdraw', description: 'Вывести деньги' }, { command: 'banner', description: 'Баннер' }, { command: 'rules', description: 'Правила' }] });
    for (;;) {
      const r = await api('getUpdates', { offset, timeout: 50, allowed_updates: ['message', 'callback_query'] });
      if (!r.ok) { await new Promise(s => setTimeout(s, 5000)); continue; }
      for (const u of r.result) {
        offset = u.update_id + 1;
        try { if (u.message) await onMessage(u.message); else if (u.callback_query) await onCallback(u.callback_query); } catch (e) { console.error('bot', e.message); }
      }
    }
  }
  if (TOKEN) loop(); else console.log('Telegram-бот выключен: нет TELEGRAM_BOT_TOKEN');

  // для сайта: ник бота и сводка для админа
  app.get('/api/earn/info', (req, res) => res.json({ bot: BOT_NAME || kv.get('bot_name') || '', tiers: TIERS }));
  app.get('/api/admin/earn', admin, (req, res) => res.json({ on: !!TOKEN, bot: BOT_NAME, admin_code: kv.get('admin_code'), admin_linked: !!adminId(),
    claims: q('SELECT id,tg_user,url,tier,payout,kaspi,status,reason,created_at FROM earn_claims ORDER BY id DESC LIMIT 100').all() }));
};
