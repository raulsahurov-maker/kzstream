// Один и тот же перевод часто приходит двумя уведомлениями: Kaspi обновляет пуш, дублирует его другой строкой,
// или его присылают сразу телефон и компьютер. Текст при этом немного отличается, поэтому сравниваем «по смыслу».
const norm = v => String(v || '').toLowerCase().replace(/ё/g, 'е').replace(/(…|\.{3})\s*$/, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// 'same' — одно имя (в том числе «Арысланбек Т.» и «Арысланбек Тулегенов»), 'one' — имя есть только в одном,
// 'none' — имени нет в обоих, 'diff' — разные люди
function senderRel(a, b) {
  a = norm(a); b = norm(b);
  if (!a && !b) return 'none';
  if (!a || !b) return 'one';
  if (a === b) return 'same';
  const [a1, a2 = ''] = a.split(' '), [b1, b2 = ''] = b.split(' ');
  return a1 === b1 && (!a2 || !b2 || a2.startsWith(b2) || b2.startsWith(a2)) ? 'same' : 'diff';
}
const msgSame = (a, b) => { a = norm(a); b = norm(b); return a === b || a.startsWith(b) || b.startsWith(a); }; // пустое сообщение подходит к любому

/** a — раньше, b — позже (сумма уже одинаковая), dt — разница в мс */
function sameTransfer(a, b, dt) {
  if (dt < 0 || dt > 90e3) return false;
  const s = senderRel(a.sender, b.sender), m = msgSame(a.message, b.message);
  if (s === 'diff') return false;
  if (s === 'same') return m || dt <= 10e3;
  return m && dt <= 20e3;
}
module.exports = { sameTransfer };
