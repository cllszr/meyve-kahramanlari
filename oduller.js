// ---------- ÖDÜLLER: yıldız (⭐), günlük hediye ve yıldızla kahraman açma ----------
// Yıldızlar bölüm bitince, her gün hediye kutusundan ve iki kişilik oyunlardan gelir; kilitli kahramanı açmaya harcanır.
// Gün kaçırılınca hediye takvimi geri gitmez (çocuk üzülmesin); yalnızca "üst üste gün" sayısı yeniden başlar.
const REWARDS = {
  win: 3,                        // bölüm geçince
  hard: [0, 0, 1, 2],            // zorluk başına ek yıldız (Kolay, Normal, Zor, Efsane)
  lose: 1,                       // denediği için
  duo: 2,                        // iki kişilik maç veya online yarış bitince
  heroPrice: 20,                 // kilitli kahramanı açmak
  days: [5, 5, 10, 10, 15, 20, 'hero'],   // günlük hediye takvimi; 7. gün sürpriz kahraman
  noHero: 30,                    // açılacak kahraman kalmadıysa 7. gün bu kadar yıldız
};

const dayName = (date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
const today = () => dayName(new Date());
const yesterday = () => { const date = new Date(); date.setDate(date.getDate() - 1); return dayName(date); };
const giftReady = () => save.giftDay !== today();

/** Bölüm geçince sırayla açılan kahramanlar ve yıldızla alınanlar. */
const heroLocked = (i, open = save.unlocked) => i >= open && i < DRAWN_COUNT && !save.bought.includes(i);
/** Bölüm geçince sıradaki kilitli kahramanları açar (yıldızla alınmış olanları atlar). */
function unlockNext(count) {
  const fresh = [];
  while (fresh.length < count && save.unlocked < DRAWN_COUNT) {
    const i = save.unlocked++;
    if (!save.bought.includes(i)) fresh.push(HEROES[i]);
  }
  return fresh;
}

function addStars(count) {
  if (!count) return 0;
  save.stars += count;
  store();
  updateStars();
  return count;
}
function updateStars() {
  $('stars').textContent = `⭐ ${save.stars}`;
  $('streak').hidden = !save.streak;
  $('streak').textContent = `🔥 ${save.streak} gün`;
  const ready = giftReady();
  $('giftButton').classList.toggle('ready', ready);
  $('giftButton').textContent = ready ? '🎁 Hediyen var!' : '🎁 Yarın yeni hediye';
}

let toastTimer;
function toast(text) {
  $('toast').textContent = text;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2600);
}

/** Kilitli kahramana dokununca: yıldız yetiyorsa açılır ve seçilir. */
function buyHero(i, done) {
  const missing = REWARDS.heroPrice - save.stars;
  if (missing > 0) {
    SOUNDS.hit();
    return toast(`⭐ ${missing} yıldız daha topla, sonra açarsın!`);
  }
  save.stars -= REWARDS.heroPrice;
  save.bought.push(i);
  store();
  updateStars();
  SOUNDS.win();
  setTimeout(() => heroVoice(HEROES[i]), 700);
  toast(`🎉 ${HEROES[i].name} açıldı!`);
  done(i);
}

// ---------- Günlük hediye ekranı ----------
function openGift() {
  $('menu').hidden = $('pick').hidden = true;
  $('gift').hidden = false;
  const ready = giftReady(), length = REWARDS.days.length;
  // Bugün 7. günü alan, takvimi yarına kadar tamamlanmış görür.
  const day = !ready && save.giftCount % length === 0 ? length : save.giftCount % length;
  $('giftDays').replaceChildren(...REWARDS.days.map((reward, n) => {
    const tile = document.createElement('div');
    tile.className = n < day ? 'done' : n === day ? (ready ? 'now' : 'next') : '';
    tile.innerHTML = `<small>${n + 1}. gün</small><b>${reward === 'hero' ? '🦸' : '⭐'}</b><small>${reward === 'hero' ? 'Kahraman' : `+${reward}`}</small>`;
    return tile;
  }));
  $('giftHero').hidden = true;
  $('giftText').textContent = ready
    ? 'Her gün gel, hediyeni al! 7. gün sürpriz bir kahraman var.'
    : 'Bugünkü hediyeni aldın. Yarın yine gel! 🌙';
  $('giftOpen').hidden = !ready;
  $('giftClose').textContent = ready ? 'Sonra' : '▶ OYNA';
}

function claimGift() {
  if (!giftReady()) return;
  const day = save.giftCount % REWARDS.days.length;
  let reward = REWARDS.days[day], hero = null;
  save.streak = save.giftDay === yesterday() ? save.streak + 1 : 1;
  save.giftDay = today();
  save.giftCount++;
  if (reward === 'hero') {
    const locked = HEROES.map((_, i) => i).filter((i) => heroLocked(i));
    if (locked.length) {
      const i = locked[Math.floor(Math.random() * locked.length)];
      save.bought.push(i);
      hero = HEROES[i];
    } else reward = REWARDS.noHero;
  }
  if (typeof reward === 'number') save.stars += reward;
  store();
  updateStars();
  openGift();
  SOUNDS.win();
  $('giftText').textContent = hero ? `🎉 Sürpriz! Yeni kahramanın: ${hero.name}!` : `🎉 +${reward} yıldız! ${save.streak > 1 ? `${save.streak} gündür üst üste geliyorsun! 🔥` : 'Yarın yine gel!'}`;
  const shown = hero ?? currentHero();
  $('giftHero').hidden = false;
  showLive($('giftHero'), shown, 90, 'cheer');
  setTimeout(() => heroVoice(shown), 900);
  for (let i = 0; i < 14; i++) burst(Math.random() * W, Math.random() * H * 0.6, PARTY[i % PARTY.length]);
}

function setupRewards() {
  $('giftButton').onclick = () => { SOUNDS.fruit(); openGift(); };
  $('giftOpen').onclick = claimGift;
  $('giftClose').onclick = () => { SOUNDS.fruit(); openMenu(); };
  $('stars').onclick = () => { SOUNDS.fruit(); openPick('hero'); };
}
