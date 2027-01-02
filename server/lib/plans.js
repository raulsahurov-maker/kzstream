// Тарифы KZStream и их ограничения
const PLANS = {
  free: {
    id: 'free', name: 'Free', price: 0,
    storageMB: 10, maxDuration: 8, tts: false, voicesAll: false, ttsAdvanced: false, voice: false,
    nicks: false, ads: true, info: true, timer: true, shop: false, roulette: false,
    tiktok: false, media: 100, hotkeys: false, webhooks: false, memes: false, freezeDays: 0, ttHours: 1,
  },
  lite: {
    id: 'lite', name: 'Lite', price: 2690,
    storageMB: 50, maxDuration: 30, tts: true, voicesAll: true, ttsAdvanced: false, voice: true,
    nicks: true, ads: false, info: true, timer: true, shop: true, roulette: true,
    tiktok: true, media: 500, hotkeys: false, webhooks: false, memes: false, freezeDays: 5, ttHours: 7,
  },
  pro: {
    id: 'pro', name: 'Pro', price: 5000,
    storageMB: 100, maxDuration: 60, tts: true, voicesAll: true, ttsAdvanced: true, voice: true,
    nicks: true, ads: false, info: true, timer: true, shop: true, roulette: true,
    tiktok: true, media: Infinity, hotkeys: true, webhooks: true, memes: true, freezeDays: 10, ttHours: Infinity,
  },
};

function effectivePlan(user) {
  if (!user) return PLANS.free;
  if (user.is_admin) return PLANS.pro; // владелец сервиса — все функции
  if (user.plan !== 'free' && user.plan_until && user.plan_until > Date.now()) return PLANS[user.plan] || PLANS.free;
  return PLANS.free;
}

module.exports = { PLANS, effectivePlan };
