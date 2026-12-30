// Разбор текста банковских уведомлений (Kaspi и другие банки Казахстана).
// Зритель переводит деньги напрямую через Kaspi и пишет сообщение в комментарии к переводу.
// Возвращает { amount, sender, message, media_url } для входящего перевода или null.

const OUTGOING = /(вы\s+перевели|исходящий\s+перевод|перевод\s+на\s+карту\s+\d|покупка|оплата\s|списан|снятие|платёж|платеж|отправлен[оа]?\s+вами|аударымыңыз|сатып\s+алу|төлем|код\s+подтверждения|одноразовый\s+код)/i;
const INCOMING = /(перевод|пополнен|поступ|зачислен|получен|перевел|перевела|перевёл|вам\s+отправил|аударым|аударды|түсті|келді|\+\s*\d)/i;

const NUM = '(\\d{1,3}(?:[\\s\\u00a0\\u202f]\\d{3})+|\\d+)(?:[.,]\\d{1,2})?';
const AMOUNT_RES = [
  new RegExp('\\+?\\s*' + NUM + '\\s*(?:₸|тг\\.?|тенге|kzt)', 'i'),
  new RegExp('(?:₸|kzt)\\s*' + NUM, 'i'),
];
const L = 'A-ZА-ЯЁӘҒҚҢӨҰҮҺІ', l = 'a-zа-яёәғқңөұүһі';
// имя: «Алибек Т.» или ЗАГЛАВНЫМИ «АЛИБЕК Т.» (так пишет Halyk)
const NAME = `([${L}](?:[${l}\\-]+|[${L}\\-]+)(?:\\s+[${L}](?:[${l}\\-]*|[${L}\\-]*)\\.?)?)`;
const CUR = '(?:₸|тг\\.?|тенге|kzt)';
const SENDER_RES = [
  new RegExp(`(?:от|from|[Оо]тправитель:?|[Жж]іберуші:?)\\s+${NAME}`, 'gu'),
  // Kaspi: «Пополнение: 100 ₸ Арысланбек Т.» — имя сразу после суммы (в одну строку)
  new RegExp(`\\d\\s*${CUR}\\s+${NAME}\\s*$`, 'gimu'),
  new RegExp(`\\d\\s*${CUR}\\s+${NAME}\\s*:`, 'gimu'),
  new RegExp(`${NAME}\\s+(?:перевел|перевела|перевёл|отправил|отправила|аударды)`, 'gu'),
  // Kaspi: «Арысланбек Т.: текст» — имя, двоеточие, сообщение
  new RegExp(`^${NAME}\\s*:\\s*\\S`, 'gmu'),
  // Kaspi: имя отправителя отдельной строкой («Арысланбек Т.»)
  new RegExp(`^${NAME}\\s*$`, 'gmu'),
];
const NOT_NAME = /^(Kaspi|Перевод|Пополнение|Вам|Поступление|Каспи|Сообщение|Комментарий|Зачисление|Подтвердить|Halyk|Homebank|Jusan|Freedom|Сейчас|Gold|Отправитель|Получатель|Входящий|Карта|KZT|Сумма|Доступно|Баланс)/i;
const MSG_LABEL = /(?:сообщение|комментарий|коммент|назначение|хабарлама|пікір|message)\s*[:\-—]\s*([\s\S]+)/i;
const SERVICE_LINE = /^(kaspi(\.kz)?|kaspi\s*gold|kaspi\s*bank|каспи|halyk(\s*bank)?|homebank|freedom(\s*bank)?|jusan|freedom|bcc|forte|перевод|переводы|пополнение|поступление|зачисление|входящий\s+перевод|аударым)\.?$/i;
const JUNK_LINE = /(баланс|доступно|остаток|қалдық|карта\s*\*|\*{2,}\d{2,}|\d{2}:\d{2}|подробнее|нажмите|подтвердить\s+получение|^сейчас$)/i;
const W = (list) => new RegExp(`(?<!\\p{L})(?:${list})(?!\\p{L})`, 'giu');
const SERVICE_WORDS = W('вам\\s+перевели|перевел\\(а\\)|перевела|перевёл|перевел|отправила|отправил|входящий\\s+перевод|перевод|пополнение|поступление|зачисление|на\\s+kaspi\\s*gold|kaspi\\s*gold|на\\s+карту|на\\s+сумму|сумма:?|отправитель:?|получено|halyk\\s*bank|freedom\\s*bank|от|from|вам');
const YT = /(https?:\/\/)?(www\.|m\.|music\.)?(youtube\.com\/(watch\?[^\s]*v=|shorts\/|live\/|embed\/)|youtu\.be\/)[\w\-]{11}[^\s]*/i;

function parseAmount(text) {
  for (const re of AMOUNT_RES) {
    const m = text.match(re);
    if (m) {
      const n = parseInt(m[1].replace(/[\s  ]/g, ''), 10);
      if (n > 0 && n < 100000000) return n;
    }
  }
  return 0;
}

function parseSender(title, text) {
  const all = [text, title].filter(Boolean).join('\n');
  for (const re of SENDER_RES) {
    for (const m of all.matchAll(re)) {
      const n = m[1].trim();
      if (!NOT_NAME.test(n) && !SERVICE_LINE.test(n)) return n;
    }
  }
  return '';
}

function parseMessage(title, text, sender) {
  const full = `${title}\n${text}`;
  const labeled = full.match(MSG_LABEL);
  let msg = '';
  if (labeled) msg = labeled[1];
  else {
    // убираем служебное: сумму, отправителя, слова «перевод», баланс и т. п. — остаётся комментарий зрителя
    msg = text.split(/\n+/).map(line => {
      let s = line.trim();
      if (!s || SERVICE_LINE.test(s) || JUNK_LINE.test(s)) return '';
      if (sender && s.replace(/[.\s]/g, '') === sender.replace(/[.\s]/g, '')) return '';
      if (sender && s.startsWith(sender) && /^\s*:/.test(s.slice(sender.length))) return s.slice(sender.length).replace(/^\s*:\s*/, '');
      const bankLine = AMOUNT_RES[0].test(s) || AMOUNT_RES[1].test(s) || (sender && s.includes(sender));
      if (!bankLine) return s; // отдельная строка — это комментарий зрителя, оставляем как есть
      s = s.replace(AMOUNT_RES[0], ' ').replace(AMOUNT_RES[1], ' ');
      if (sender) s = s.split(sender).join(' ');
      s = s.replace(SERVICE_WORDS, ' ')
        .replace(/^[\s.,:;—\-+]+|[\s.,:;—\-]+$/g, '').replace(/\s{2,}/g, ' ');
      return s.length > 1 ? s : '';
    }).filter(Boolean).join(' ');
  }
  msg = msg.replace(/\s+/g, ' ').trim().slice(0, 300);
  const yt = msg.match(YT);
  return { message: msg, media_url: yt ? (yt[0].startsWith('http') ? yt[0] : 'https://' + yt[0]) : '' };
}

// Главный формат Kaspi: «Пополнение: 500 ₸⏎Али А.: сообщение». Имя и сообщение стоят на известных местах,
// поэтому берём их прямо оттуда: слова зрителя («200 тг держи», «от Марата перевод») не путаются с именем и суммой.
const KASPI = new RegExp(`^\\s*Пополнение:?\\s*${NUM}\\s*(?:₸|тг\\.?|тенге|KZT)\\s+${NAME}\\s*(?::\\s*([\\s\\S]*))?$`, 'u');
const TAIL_LINE = /^\s*(доступно|баланс|остаток|қалдық)\s*:?\s*[\d\s\u00a0\u202f.,]+(₸|тг|kzt)/i;
function parseKaspi(text) {
  const clean = text.split('\n').filter((l, i) => !i || !(TAIL_LINE.test(l) || SERVICE_LINE.test(l.trim()))).join('\n').trim();
  const m = clean.match(KASPI);
  if (!m || NOT_NAME.test(m[2])) return null;
  const amount = parseAmount(clean); if (!amount) return null;
  const message = (m[3] || '').replace(/\s+/g, ' ').trim().slice(0, 300), yt = message.match(YT);
  return { amount, sender: m[2].trim(), message, media_url: yt ? (yt[0].startsWith('http') ? yt[0] : 'https://' + yt[0]) : '' };
}

function parseNotification({ title = '', text = '' }) {
  const full = `${title}\n${text}`.trim();
  if (!full) return null;
  const k = parseKaspi(text); if (k) return k;
  // банк прямо пишет «Пополнение: …» / «Вам перевели …» — это приход, даже если зритель написал в сообщении «оплата», «покупка» и т. п.
  const head = text.trim() || title;
  const sureIn = /^\s*(\+\s*\d|пополнение|поступление|зачисление|зачислен|входящий\s+перевод|вам\s+(перевели|отправил)|толықтыру|сізге)/i.test(head) || /вам\s+перевели|вам\s+отправил|перевел\(а\)\s+вам|перев[её]ла?\s+вам/i.test(full);
  if (!sureIn && OUTGOING.test(full)) return null;
  const amount = parseAmount(full);
  if (!amount) return null;
  if (!INCOMING.test(full) && !/^\s*\+/.test(text)) return null;
  const sender = parseSender(title, text);
  const msg = parseMessage(title, text, sender);
  // «АЛИБЕК Т.» (Halyk пишет заглавными) -> «Алибек Т.»
  const nice = sender && sender === sender.toUpperCase() ? sender.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()) : sender;
  return { amount, sender: nice, ...msg };
}

module.exports = { parseNotification, parseAmount, parseSender };
