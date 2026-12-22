// ---------- AYARLAR: oyunu kolaylaştırmak veya zorlaştırmak için bunlarla oynayın ----------
// Zorluk: speed hız çarpanı, run Atla modunun hız çarpanı, hearts can, crowd düşenlerin sıklığı,
// villains kötülerin çokluğu, most kötülerin en yüksek oranı, early yeni kötüler kaç bölüm erken çıkar,
// rivalShot maçta rakibin süper şutu kaç saniyede dolar (0: atamaz), goal toplanacak meyve çarpanı.
// Yarışta: race hız, rival rakiplerin hızı (1: seninle aynı; meyve toplayıp turbo alamadıkları için biraz hızlıdırlar), blind rakiplerin engeli görmeme oranı, place kazandıran en son sıra.
const DIFFICULTIES = [
  { name: '🙂 Kolay', speed: 0.9, run: 0.9, hearts: 4, crowd: 1, villains: 0.8, most: 0.42, early: 0, rivalShot: 0, goal: 1, race: 6, rival: 1.1, blind: 0.35, place: 3 },
  { name: '😎 Normal', speed: 1.15, run: 1.25, hearts: 3, crowd: 1.2, villains: 1.2, most: 0.42, early: 0, rivalShot: 0, goal: 1, race: 7.5, rival: 1.15, blind: 0.22, place: 2 },
  { name: '🔥 Zor', speed: 1.65, run: 1.6, hearts: 3, crowd: 1.7, villains: 2.1, most: 0.46, early: 2, rivalShot: 12, goal: 1.3, race: 9, rival: 1.11, blind: 0.12, place: 1 },
  { name: '🌋 Efsane', speed: 1.85, run: 1.75, hearts: 2, crowd: 1.9, villains: 2.6, most: 0.46, early: 4, rivalShot: 8, goal: 1.4, race: 10, rival: 1.16, blind: 0.06, place: 1 },
];
const SETTINGS = {
  firstGoal: 10,          // 1. bölümde toplanacak meyve
  goalStep: 3,            // her bölümde eklenen meyve
  startSpeed: 0.24,       // düşme hızı: saniyede ekran yüksekliğinin oranı
  speedStep: 0.025,       // her bölümde hızlanma
  maxSpeed: 0.55,
  superSeconds: 6,        // süper gücün süresi
  runSpeed: 2.6,          // engel atlama: saniyede kaç kahraman boyu
  runSpeedStep: 0.2,
  maxRunSpeed: 4.6,
  jumpHeight: 1.75,       // zıplama yüksekliği (kahraman boyu)
  jumpSeconds: 0.9,       // havada kalma süresi
  jetSeconds: 1.6,        // jetpack yakıtı: basılı tutunca kaç saniye uçar
  jetHeight: 2.3,         // jetpack ile çıkılan yükseklik (kahraman boyu)
  newHeroes: 2,           // her bölüm sonunda açılan kahraman sayısı
  bossEvery: 3,           // Topla ve Atla modunda kaç bölümde bir patron gelir (Küf Kral, Hırçın Kabak)
  bossThrow: 2.4,         // Küf Kral kaç saniyede bir peynir atar (zorlukla sıklaşır)
  stickySeconds: 2.5,     // sakız kaç saniye yavaşlatır
};
// Topla modunda sonradan gelen kötüler: ilk çıktıkları bölüm ve adları. Numaraları update() içinde.
const NEW_VILLAINS = {
  biber: { from: 2, name: 'Acı Biber' },
  hayalet: { from: 3, name: 'Böö Hayalet' },
  sakiz: { from: 4, name: 'Vıcık Sakız' },
  supurge: { from: 5, name: 'Hüpür Süpürge' },
};
const PARTY = ['#ff3d81', '#ffd21f', '#3ccf5a', '#3d8bff', '#b65cff', '#ff8a1f'];
// Her bölüm sıradaki dünyada geçer.
const WORLDS = [
  { sky: ['#1fa8ff', '#c9f6ff'], city: ['#ff9eb5', '#ffd166', '#8ee3c8', '#a9b8ff'], grass: '#4fd14a', edge: '#2fa637', sun: '#ffe14d', rainbow: true },
  { sky: ['#ff5f8f', '#ffe08a'], city: ['#b84a8c', '#e0637a', '#8d4fa8', '#f08a5d'], grass: '#ffa63d', edge: '#e07a1f', sun: '#fff3a0' },
  { sky: ['#c48bff', '#ffd3ec'], city: ['#ff8fc7', '#8fd8ff', '#fff09a', '#a4f0b8'], grass: '#ff9ad0', edge: '#e65fa8', sun: '#ffffff', rainbow: true },
  { sky: ['#1b1464', '#6a3fc4'], city: ['#3a2f8f', '#51379e', '#2d4aa3', '#6b3f9c'], grass: '#2f9e8f', edge: '#1f7a70', sun: '#f4f1c9', night: true },
  { sky: ['#00b8c4', '#d6fff0'], city: ['#ff8a5c', '#ffd166', '#4fd1c5', '#ff9ebb'], grass: '#f6d77a', edge: '#dcb24a', sun: '#ffe14d' },
];
// Her bölümün sürprizi: 1. bölüm sade geçer, sonra listedekiler sırayla gelir.
const TWISTS = {
  altin: '🌟 Altın yıldız: 3 puan!',
  ruzgar: '💨 Rüzgâr esiyor!',
  karanlik: '🔦 Karanlık bölüm!',
  dev: '🦖 Dev kötüler!',
  firtina: '⛈️ Meyve fırtınası!',
  kapi: '🦷 Dişli kapılar!',
  ay: '🌙 Ay yürüyüşü!',
  turbo: '🏎️ Turbo koşu!',
  buz: '🧊 Buzlu saha!',
  devtop: '🎈 Dev top!',
  balon: '🎁 Güç yağmuru!',
  yagmur: '🌧️ Yağmurlu yol!',
  roket: '🚀 Bol turbo!',
};
const TWIST_ORDER = {
  catch: ['altin', 'ruzgar', 'karanlik', 'dev', 'firtina'],
  run: ['kapi', 'ay', 'karanlik', 'altin', 'turbo'],
  match: ['balon', 'ay', 'devtop', 'buz', 'ruzgar'],
  race: ['yagmur', 'altin', 'karanlik', 'roket', 'ruzgar'],
  fly: ['altin', 'ruzgar', 'dev', 'karanlik', 'firtina'],
  saha: ['ruzgar', ''],   // bir rüzgârlı, bir sade; topun boyu hep aynı
};
const FRUITS = ['🍎', '🍌', '🍓', '🍇', '🍊', '🍉', '🍒', '🍐', '🍑', '🥝'];

const $ = (id) => document.getElementById(id);
const canvas = $('game');
const ctx = canvas.getContext('2d');

// ---------- KAYIT (rekor ve açılan kahramanlar bu cihazda saklanır) ----------
const save = { best: 0, unlocked: 1, hero: 0, muted: false, difficulty: 1, duo: [0, 1], car: 0, stars: 0, bought: [], giftDay: '', giftCount: 0, streak: 0, reached: {} };
try { Object.assign(save, JSON.parse(localStorage.getItem('meyve-kahramanlari'))); } catch { /* kayıt yok */ }
if (!Array.isArray(save.bought)) save.bought = [];
if (typeof save.reached !== 'object' || !save.reached) save.reached = {};   // her modda ulaşılan bölüm
function store() {
  try { localStorage.setItem('meyve-kahramanlari', JSON.stringify(save)); } catch { /* gizli sekme */ }
}

// ---------- SES ----------
let audio;
function beep(notes, type = 'triangle', length = 0.12) {
  if (save.muted) return;
  audio ??= new AudioContext();
  audio.resume();
  notes.forEach((hz, i) => {
    const at = audio.currentTime + i * length * 0.8;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0.16, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + length);
  });
}
const SOUNDS = {
  fruit: () => beep([620 + Math.random() * 200, 900]),
  hit: () => beep([200, 130], 'sawtooth', 0.18),
  power: () => beep([440, 550, 660, 880]),
  jump: () => beep([330, 520], 'sine', 0.1),
  jet: () => beep([140, 170, 200, 230], 'sawtooth', 0.14),
  win: () => beep([523, 659, 784, 1047, 784, 1047], 'triangle', 0.18),
  lose: () => beep([392, 330, 262], 'triangle', 0.25),
};

// Kahramanın sesi: adına uyan ses sesler.js içindedir. Fotoğraflı kahramanlar adlarından üretilen bir melodi çalar.
const NOTES = [392, 440, 494, 523, 587, 659, 784, 880];
let voiceOut;
function heroVoice(hero) {
  if (save.muted) return;
  const parts = hero.photo ? null : HERO_SOUNDS[hero.id];
  if (!parts) {
    const seed = heroSeed({ name: hero.name });
    return beep([...[0, 1, 2].map((n) => NOTES[Math.floor(seed / 8 ** n) % 8]), 1047], 'triangle', 0.15);
  }
  audio ??= new AudioContext();
  audio.resume();
  // Hızlı hızlı kahraman seçilince sesler üst üste binmesin: önceki ses susar.
  voiceOut?.gain.setTargetAtTime(0, audio.currentTime, 0.02);
  voiceOut = audio.createGain();
  voiceOut.connect(audio.destination);
  playParts(audio, parts, voiceOut, audio.currentTime + 0.03);
}

// Sevinç gösterisi: kahraman kısa bir süre zıplar ve güler. Maçta yalnızca gol atan (cheerPlayer) sevinir.
let cheerLeft = 0, cheerPlayer = null;
function cheer(player = null, seconds = 1.2) {
  cheerLeft = seconds;
  cheerPlayer = player;
}
const heroMood = (hurt) => (hurt ? 'ouch' : cheerLeft > 0 ? 'cheer' : 'happy');

// ---------- OYUN DURUMU ----------
let W = 0, H = 0, heroSize = 100;
let state = 'menu';       // menu | play | pause | message
let mode = 'catch';       // catch: meyve topla | run: engel atla | fly: pervaneyle uç | match: maç | race: yarış | saha: yukarıdan futbol
let air = 0, airSpeed = 0, jumpsLeft = 2;   // engel atlama: yerden yükseklik ve zıplama
let fuel = 0, holdTime = 0, flying = false;   // jetpack
let flyFinger = null, duckFinger = null;      // basılı tutan parmaklar (pointerId)
let distance = 0;
let combo = 0;
let level = 1, caught = 0, total = 0, hearts = SETTINGS.hearts;
let items = [], sparks = [];
let heroX = 0, targetX = 0;
let time = 0, spawnIn = 0, superLeft = 0, safeLeft = 0;
let stickyLeft = 0, throwIn = 0, bossOuch = 0;   // sakız ve Küf Kral
const keys = { left: false, right: false, a: false, d: false, up: false, down: false };

// Seçili kahramanın fotoğrafı silindiyse ilk kahramana dön.
const currentHero = () => HEROES[save.hero] ?? HEROES[0];
const has = (power) => !net?.playing && currentHero().power === power;
const difficulty = () => DIFFICULTIES[net?.playing ? net.difficulty : save.difficulty] ?? DIFFICULTIES[1];
const world = () => WORLDS[state === 'menu' ? 0 : (level - 1) % WORLDS.length];
const maxHearts = () => difficulty().hearts + (has('heart') ? 1 : 0);
const superTime = () => SETTINGS.superSeconds * (has('long') ? 1.6 : 1);
const slowdown = () => (has('slow') ? 0.82 : 1);
const threat = () => level + difficulty().early;   // hangi kötülerin çıkacağını belirler
const isBoss = () => (mode === 'catch' || mode === 'run') && level % SETTINGS.bossEvery === 0;
const bossName = () => (mode === 'run' ? 'Hırçın Kabak' : 'Küf Kral');
const twist = () => (level < 2 ? '' : TWIST_ORDER[mode][(level - 2) % TWIST_ORDER[mode].length]);
const jumpSeconds = () => SETTINGS.jumpSeconds * (twist() === 'ay' ? 1.35 : 1);
const bossX = () => (mode === 'run' ? W - heroSize * 0.75 : W / 2 + Math.sin(time * 0.9) * W * 0.32);
const bossY = () => (mode === 'run' ? groundY() - heroSize * (0.72 + Math.abs(Math.sin(time * 3)) * 0.3) : 70 + heroSize * 0.75);
const goal = () => Math.round((SETTINGS.firstGoal + (level - 1) * SETTINGS.goalStep) * difficulty().goal);
const basketY = () => H - heroSize * 1.35;
// Engel atlamada EĞİL düğmesine yer açılır: dikeyde yerin altında, yatayda kahramanın solunda.
const groundY = () => H - (mode === 'run' && H > W ? Math.max(heroSize * 0.35, 140) : heroSize * 0.35);
const runnerX = () => Math.max(heroSize * 0.8, W * 0.2, H > W ? 0 : 115 + heroSize * 0.65);
const ducking = () => mode === 'run' && (duckFinger !== null || keys.down);
const heroHeight = () => (ducking() ? 0.5 : 0.9);   // çarpışmada kahramanın boyu

// Online maçta iki cihaz aynı boyda bir sahada oynar; view o sahayı ekrana sığdırır.
let view = { scale: 1, x: 0, y: 0 };
const fieldX = (screenX) => (screenX - view.x) / view.scale;

function resize() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const oldW = W, oldH = H;
  const wide = window.innerWidth, high = window.innerHeight;
  [W, H] = net?.playing && mode === 'match' ? ONLINE.field : [wide, high];
  const scale = Math.min(wide / W, high / H);
  view = { scale, x: (wide - W * scale) / 2, y: (high - H * scale) / 2 };
  canvas.width = wide * ratio;
  canvas.height = high * ratio;
  ctx.setTransform(ratio * scale, 0, 0, ratio * scale, view.x * ratio, view.y * ratio);
  heroSize = Math.max(80, Math.min(150, Math.min(W, H) * 0.24));
  const change = oldW ? W / oldW : 1;
  heroX = oldW ? heroX * change : W / 2;
  targetX = oldW ? targetX * change : W / 2;
  for (const item of items) item.x *= change;
  // Maç sırasında tablet dönerse oyuncular ve top sahada kalsın.
  if (mode === 'match' && ball) {
    for (const thing of [me, rival, ball, ...boxes]) thing.x *= change;
    rival.targetX *= change;
    ball.y *= H / oldH;
  }
}

function startLevel() {
  items = [];
  sparks = [];
  caught = 0;
  hearts = maxHearts();
  superLeft = has('start') ? 4 : 0;
  combo = 0;
  cheerLeft = 0;
  safeLeft = stickyLeft = bossOuch = 0;
  throwIn = SETTINGS.bossThrow;
  spawnIn = 0.6;
  air = airSpeed = 0;
  jumpsLeft = 2;
  fuel = SETTINGS.jetSeconds;
  holdTime = 0;
  flying = false;
  flyFinger = duckFinger = null;
  heroX = targetX = W / 2;
  if (mode === 'match') startMatch();
  if (mode === 'race') startRace();
  if (mode === 'fly') startFly();
  if (mode === 'saha') startSaha();
  const fresh = Object.values(NEW_VILLAINS).find((v) => v.from === threat());
  const news = isBoss() ? `${bossName().toLocaleUpperCase('tr')} GELDİ!` : mode === 'catch' && fresh ? `Dikkat: ${fresh.name}!` : '';
  if (twist()) sparks.push({ x: W / 2, y: H * 0.36, vx: 0, vy: -12, life: 2.6, text: TWISTS[twist()] });
  if (news) sparks.push({ x: W / 2, y: H * 0.45, vx: 0, vy: -12, life: 2.2, text: news });
  setState('play');
}

function setState(next) {
  state = next;
  $('menu').hidden = next !== 'menu';
  $('pick').hidden = $('online').hidden = $('gift').hidden = true;
  $('message').hidden = next !== 'message' && next !== 'pause';
  $('hud').hidden = next !== 'play';
  $('hud').classList.toggle('saha', mode === 'saha');   // sahada tabela en üstte ve ince
  $('duck').hidden = next !== 'play' || mode !== 'run';
  $('kick').hidden = $('pass').hidden = next !== 'play' || mode !== 'saha';
  $('sahaSetup').hidden = $('matchSetup').hidden = true;
  updateVoice();
  updateHud();
}

function updateHud() {
  if (mode === 'match' && duo) {
    $('hearts').textContent = '';
    $('bar').style.width = 0;
    $('count').textContent = `${DUO.players[0].icon} ${myGoals} - ${rivalGoals} ${DUO.players[1].icon}`;
    return;
  }
  if (mode === 'match') {
    $('hearts').textContent = '⚽'.repeat(myGoals);
    $('bar').style.width = `${(myGoals / MATCH.goals) * 100}%`;
    $('count').textContent = `Sen ${myGoals} - ${rivalGoals} Rakip`;
    return;
  }
  if (mode === 'saha') return sahaHud();
  if (mode === 'fly') {
    $('hearts').textContent = '❤️'.repeat(hearts) + '🤍'.repeat(Math.max(0, maxHearts() - hearts));
    $('bar').style.width = `${Math.min(1, flown / flyGoal) * 100}%`;
    $('count').textContent = `🎈 ${meters(flown)} / ${meters(flyGoal)} m`;
    return;
  }
  if (mode === 'race') {
    $('hearts').textContent = `🍓${raceFruits}/${RACE.fruits}`;
    $('bar').style.width = `${Math.min(1, racer.pos / trackLength) * 100}%`;
    $('count').textContent = `🏁 ${place}. sıradasın`;
    return;
  }
  $('hearts').textContent = '❤️'.repeat(hearts) + '🤍'.repeat(Math.max(0, maxHearts() - hearts));
  if (isBoss()) {   // çubuk patronun gücüdür, meyve topladıkça azalır
    $('bar').style.width = `${Math.max(0, 1 - caught / goal()) * 100}%`;
    $('count').textContent = `${mode === 'run' ? '🎃 Kabak' : '👑 Küf Kral'}: ${Math.max(0, goal() - caught)}`;
    return;
  }
  $('bar').style.width = `${(caught / goal()) * 100}%`;
  $('count').textContent = `🍓 ${Math.min(caught, goal())} / ${goal()}`;
}

const GOLD = { look: '🌟', worth: 3 };
function spawn() {
  const roll = Math.random();
  const powerChance = has('bolt') ? 0.1 : 0.05;
  const villainChance = Math.min(difficulty().most, (0.1 + level * 0.025) * difficulty().villains) * (isBoss() ? 0.6 : 1);
  const size = heroSize * 0.55;
  const item = { x: size + Math.random() * (W - size * 2), y: -size, size, spin: Math.random() * 6 };
  if (roll < powerChance && superLeft <= 0) item.kind = 'power';
  else if (roll < powerChance + villainChance) {
    item.kind = 'villain';
    const looks = VILLAIN_LOOKS.filter((look) => (NEW_VILLAINS[look]?.from ?? 1) <= threat());
    item.look = looks[Math.floor(Math.random() * looks.length)];
    item.sway = threat() >= 2 && item.look !== 'supurge' && item.look !== 'biber' ? heroSize * (0.5 + Math.random()) : 0;   // 2. bölümden sonra sallanarak düşer
    if (twist() === 'dev') item.size *= 1.5;
  } else {
    item.kind = 'fruit';
    item.look = FRUITS[Math.floor(Math.random() * FRUITS.length)];
    if (twist() === 'altin' && Math.random() < 0.2) Object.assign(item, GOLD);
  }
  items.push(item);
}

/** Küf Kral kahramanın durduğu yere peynir atar; gücü yarıya inince iki tane birden. */
function updateBoss(dt, speed) {
  bossOuch = Math.max(0, bossOuch - dt);
  throwIn -= dt;
  if (throwIn > 0) return;
  const angry = caught >= goal() / 2;
  throwIn = SETTINGS.bossThrow / difficulty().crowd;
  const size = heroSize * 0.55, x = bossX(), y = bossY();
  const seconds = (basketY() - y) / speed;
  for (const aim of angry ? [heroX, heroX + (heroX < W / 2 ? 1 : -1) * heroSize * 2] : [heroX]) {
    items.push({ kind: 'villain', look: 'peynir', x, y, size, spin: Math.random() * 6, vx: (aim - x) / seconds });
  }
  SOUNDS.hit();
}

function burst(x, y, color, text) {
  for (let i = 0; i < 10; i++) {
    const a = Math.random() * 7, v = 60 + Math.random() * 160;
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.6, color });
  }
  if (text) sparks.push({ x, y, vx: 0, vy: -70, life: 0.9, text });
}

function update(dt) {
  time += dt;
  superLeft = Math.max(0, superLeft - dt);
  safeLeft = Math.max(0, safeLeft - dt);
  cheerLeft = Math.max(0, cheerLeft - dt);

  if (mode === 'run') return updateRun(dt);
  if (mode === 'match') return updateMatch(dt);
  if (mode === 'race') return updateRace(dt);
  if (mode === 'fly') return updateFly(dt);
  if (mode === 'saha') return updateSaha(dt);

  const step = W * 0.9 * dt;
  if (keys.left) targetX -= step;
  if (keys.right) targetX += step;
  const edge = heroSize * 0.45;
  targetX = Math.max(edge, Math.min(W - edge, targetX));
  stickyLeft = Math.max(0, stickyLeft - dt);
  heroX += (targetX - heroX) * Math.min(1, dt * (stickyLeft > 0 ? 3 : 16));

  spawnIn -= dt;
  if (spawnIn <= 0) {
    spawn();
    spawnIn = Math.max(0.45, 1.05 - level * 0.05) / difficulty().crowd / (twist() === 'firtina' ? 1.3 : 1);
  }

  const speed = difficulty().speed * slowdown() * H * Math.min(SETTINGS.maxSpeed, SETTINGS.startSpeed + (level - 1) * SETTINGS.speedStep);
  const by = basketY();
  if (isBoss()) updateBoss(dt, speed);
  for (const item of items) {
    const oldY = item.y;
    item.y += speed * dt * (item.look === 'biber' ? 1.6 : 1);
    if (item.vx) item.x += item.vx * dt;
    else if (twist() === 'ruzgar') item.x = Math.max(item.size * 0.5, Math.min(W - item.size * 0.5, item.x + Math.sin(time * 0.9) * W * 0.2 * dt));
    // Süpürge kovalar ama son anda vazgeçer, kaçmaya yer kalır.
    if (item.look === 'supurge' && item.y < by * 0.65) item.x += Math.max(-1, Math.min(1, (heroX - item.x) / heroSize)) * W * 0.3 * difficulty().speed * dt;
    if (item.sway) item.x = Math.max(item.size, Math.min(W - item.size, item.x + Math.cos(time * 2.5 + item.spin) * item.sway * 2 * dt));
    if (superLeft > 0 && item.kind === 'fruit' && item.y > 0) {
      item.x += (heroX - item.x) * Math.min(1, dt * 5);   // mıknatıs
    }
    // Sepetin ağzından geçtiyse yakalandı. Kötülerin çarpma alanı daha dar, çocuk lehine.
    const reach = heroSize * (item.kind === 'villain' ? (twist() === 'dev' ? 0.55 : 0.42) : has('wide') ? 0.95 : 0.65);
    if (oldY < by + heroSize * 0.15 && item.y >= by - heroSize * 0.1 && Math.abs(item.x - heroX) < reach) {
      item.gone = true;
      collect(item);
      if (state !== 'play') return;
    }
  }
  items = items.filter((item) => !item.gone && item.y < H + item.size);
}

// ---------- ENGEL ATLAMA ----------
function jump(player = myPlayer()) {
  if (state === 'play' && mode === 'match' && kickoffIn <= 0 && hop(player)) {
    SOUNDS.jump();
    if (net && !net.host) {   // zıpladığını odayı kurana bildir
      net.hopped = 0.4;
      netSend({ t: 'hop' });
    }
  }
  if (state !== 'play' || mode !== 'run' || jumpsLeft === 0 || ducking()) return;
  airSpeed = (4 * SETTINGS.jumpHeight * heroSize) / jumpSeconds() * (jumpsLeft === 2 ? 1 : 0.8);
  jumpsLeft--;
  SOUNDS.jump();
}

// Engeller (uzunluklar kahraman boyudur). low-high: çarpan yükseklik aralığı, half: yarı genişlik,
// from: ilk çıktığı bölüm, fast: yere göre hızı, hint: ilk iki bölümde üstünde yazan ipucu,
// fruits: çevresindeki meyveler [uzaklık, yükseklik]. gap: dişli kapıda geçilecek aralığın altı ve üstü,
// moves: kapının ne kadar yukarı aşağı oynadığı.
const OVER = [[-0.7, 1.6], [0, 1.95], [0.7, 1.6]];
const UNDER = [[-0.8, 0.3], [0, 0.3], [0.8, 0.3]];
const HURDLES = [
  { look: 'corap', from: 1, up: 0.34, low: 0, high: 0.4, fruits: OVER },
  { look: 'peynir', from: 1, up: 0.34, low: 0, high: 0.4, fruits: OVER },
  { look: 'sinek', from: 1, up: 0.95, low: 0.62, high: 1.1, hint: '⬇ EĞİL', fruits: UNDER },
  { look: 'kule', from: 1, up: 0.6, low: 0, high: 1.05, big: true, hint: '⬆ ZIPLA', fruits: [[-0.8, 1.7], [0, 2.1], [0.8, 1.7]] },
  { look: 'perde', from: 2, up: 0.9, low: 0.62, high: 99, big: true, hint: '⬇ EĞİL', fruits: UNDER },
  { look: 'recel', from: 2, up: 0.1, low: 0, high: 0.1, half: 0.95, big: true, hint: '🚀 BASILI TUT', fruits: [[-1, 1.9], [-0.3, 2.3], [0.4, 2.3], [1.1, 1.9]] },
  { look: 'bulut', from: 2, up: 1.85, low: 1.75, high: 1.9, fruits: UNDER },
  { look: 'lahana', from: 3, up: 0.34, low: 0, high: 0.4, fast: 1.2, fruits: [] },
  { look: 'biber', from: 3, up: 0.36, low: 0, high: 0.45, fast: 1.5, fruits: [] },
  { look: 'hayalet', from: 4, up: 0.36, low: 0, high: 0.45, fruits: OVER },
  { look: 'sakiz', from: 4, up: 0.34, bounce: 0.7, fruits: [] },   // zıplar: üstünden atla veya yukarıdayken eğil
  { look: 'supurge', from: 5, up: 0.36, low: 0, high: 0.5, fruits: OVER },
  { look: 'kapi', from: 2, up: 0, gap: [1.2, 3.4], half: 0.8, big: true, hint: '🚀 BASILI TUT', fruits: [[-0.5, 2.4], [0.3, 2.5]] },
  { look: 'kapi', from: 4, up: 0, gap: [1.2, 3.4], half: 1.4, big: true, hint: '🚀 BASILI TUT', fruits: [[-1, 2.4], [0, 2.6], [1, 2.4]] },
  { look: 'kapi', from: 6, up: 0, gap: [1.2, 3.4], half: 0.8, moves: 0.4, big: true, fruits: [[-0.4, 2.5], [0.4, 2.5]] },
];

// Hırçın Kabak'ın atışları. Normal engeller gibi aralıklı gelir; gücü yarıya inince ikili atar.
const BOSS_THROWS = [
  { look: 'kabakcik', up: 0.34, low: 0, high: 0.4, fast: 1.25, hint: '⬆ ZIPLA', fruits: OVER },
  { look: 'cekirdek', up: 0.95, low: 0.62, high: 1.1, hint: '⬇ EĞİL', fruits: UNDER },
];
function bossAttack() {
  const s = heroSize, angry = caught >= goal() / 2;
  const add = (kind, look, dx, up, more) =>
    items.push({ ...more, kind, look, boss: true, x: W + s + dx * s, up, y: groundY() - up * s, size: s * (kind === 'villain' ? 0.62 : 0.5), spin: Math.random() * 6 });
  const fruit = () => FRUITS[Math.floor(Math.random() * FRUITS.length)];
  const attack = BOSS_THROWS[Math.floor(Math.random() * BOSS_THROWS.length)];
  const head = ((attack.fast ?? 1) - 1) * (W + s - runnerX()) / s;   // hızlı gelen uzaktan başlar
  add('villain', attack.look, head, attack.up, attack);
  if (angry && attack.look === 'kabakcik') add('villain', 'kabakcik', head + 0.65 * attack.fast, attack.up, attack);   // ikili kabakçık
  // Patron dövüşü biraz uzun sürsün diye her atışta meyve gelmez.
  if (Math.random() < 0.6) for (const [dx, up] of attack.fruits) add('fruit', fruit(), head + dx, up);
  else add('fruit', fruit(), head + 2.6, 0.5);
  throwIn = 0.45;   // patron atarken sallanır
  SOUNDS.hit();
  return angry && attack.look === 'kabakcik' ? 0.65 : 0;
}

/** Bir engel ve çevresine meyveler koyar. "up" yerden yüksekliktir (kahraman boyu). */
function spawnObstacle() {
  const s = heroSize;
  const add = (kind, look, dx, up, more) =>
    items.push({ ...more, kind, look, x: W + s + dx * s, up, y: groundY() - up * s, size: s * (kind === 'villain' ? 0.62 : 0.5), spin: Math.random() * 6 });
  const fruit = () => FRUITS[Math.floor(Math.random() * FRUITS.length)];
  const onlyGates = twist() === 'kapi' && Math.random() < 0.5;
  const choices = HURDLES.filter((h) => h.from <= threat() && (!onlyGates || h.gap));
  const hurdle = choices[Math.floor(Math.random() * choices.length)];
  const wide = hurdle.gap ? hurdle.half : 0;   // kapının önünde ve arkasında yer kalsın
  // Hızlı gelenler uzaktan başlar; böylece öndeki engele yetişip geçilmez bir ikili olmazlar.
  add('villain', hurdle.look, wide + ((hurdle.fast ?? 1) - 1) * (W + s - runnerX()) / s, hurdle.up, hurdle);
  if (threat() >= 3 && hurdle.look === 'corap' && Math.random() < 0.5) add('villain', 'corap', 0.65, 0.34, hurdle);   // ikili engel
  if (Math.random() < 0.7) for (const [dx, up] of hurdle.fruits) add('fruit', fruit(), wide + dx, up);
  if (Math.random() < (has('bolt') ? 0.25 : 0.12) && superLeft <= 0) add('power', null, wide * 2 + 2, 1.5);
  else for (const dx of [2.2, 2.9]) add('fruit', fruit(), wide * 2 + dx, 0.5);
  if (twist() === 'altin') for (const item of items) if (item.kind === 'fruit' && item.x > W && !item.rolled) { item.rolled = true; if (Math.random() < 0.2) Object.assign(item, GOLD); }
  return wide * 2;
}

function updateRun(dt) {
  const s = heroSize;
  const speed = (twist() === 'turbo' ? 1.15 : 1) * difficulty().run * slowdown() * s * Math.min(SETTINGS.maxRunSpeed, SETTINGS.runSpeed + (level - 1) * SETTINGS.runSpeedStep);
  distance += speed * dt;
  heroX = runnerX();

  const gravity = (8 * SETTINGS.jumpHeight * s) / jumpSeconds() ** 2;
  const duck = ducking();
  // Jetpack: basılı tutulunca zıplamanın tepesinde devreye girer, yakıt bitene kadar havada tutar.
  holdTime = flyFinger !== null || keys.up ? holdTime + dt : 0;
  const wasFlying = flying;
  flying = holdTime > 0.2 && !duck && air > 0 && fuel > 0 && airSpeed < s * 0.8;
  if (flying) {
    fuel = Math.max(0, fuel - dt);
    airSpeed = air < SETTINGS.jetHeight * s ? s * 0.7 : 0;
    air += airSpeed * dt;
    if (!wasFlying) SOUNDS.jet();
  } else {
    const pull = gravity * (duck ? 2.5 : 1);   // havadayken eğilince çabuk iner
    air += airSpeed * dt - (pull * dt * dt) / 2;
    airSpeed -= pull * dt;
  }
  if (air <= 0) {
    fuel = Math.min(SETTINGS.jetSeconds, fuel + dt * 1.2);   // yakıt yerde dolar
    air = 0;
    airSpeed = 0;
    jumpsLeft = 2;
  }

  throwIn = Math.max(0, throwIn - dt);
  bossOuch = Math.max(0, bossOuch - dt);
  spawnIn -= dt;
  if (spawnIn <= 0) {
    const extra = isBoss() ? bossAttack() : spawnObstacle();
    // Aralık mesafeyle ölçülür: oyun hızlansa da iki engel arasında inip tekrar zıplamaya yer kalır.
    spawnIn = ((extra + Math.max(5, (speed / s) * 1.5 * jumpSeconds()) + Math.random() * 2.2) * s) / speed;
  }

  const height = heroHeight();
  const heroY = groundY() - s * height * 0.5 - air;
  for (const item of items) {
    item.x -= speed * dt * (item.fast ?? 1);
    if (item.bounce) {
      item.up = 0.34 + Math.abs(Math.sin(time * 3 + item.spin)) * item.bounce;
      item.low = item.up - 0.3;
      item.high = item.up + 0.15;
    }
    if (item.moves) {
      const shift = (0.5 + 0.5 * Math.sin(time * 2.5 + item.spin)) * item.moves;
      item.gap = [1.2 + shift, 3.4 + shift];
    }
    item.y = groundY() - (item.gap ? 2.3 : item.up) * s;
    if (item.kind === 'villain') {
      const touches = item.gap
        ? air < s * item.gap[0] || air + s * height > s * item.gap[1]
        : air < s * item.high && air + s * height > s * item.low;
      if (Math.abs(item.x - heroX) < s * (item.half ?? 0.38) && touches && safeLeft <= 0) {
        item.gone = true;
        collect(item);
      }
    } else {
      const reach = superLeft > 0 ? 2 : has('wide') ? 1.05 : 0.72;   // süper güç uzaktan toplar
      if (Math.hypot(item.x - heroX, item.y - heroY) < s * reach) {
        item.gone = true;
        collect(item);
      }
    }
    if (state !== 'play') return;
  }
  items = items.filter((item) => !item.gone && item.x > -item.size * 2);
}

function collect(item) {
  const y = mode === 'run' || mode === 'fly' ? item.y : basketY();
  if (item.kind === 'fruit') {
    caught += item.worth ?? 1;
    total += item.worth ?? 1;
    combo++;
    // Can kaybetmeden her 5 meyvede bir bonus.
    if (combo % 5 === 0) {
      caught++;
      total++;
      burst(item.x, y, '#ff3d81', `KOMBO ${combo}! +${(item.worth ?? 1) + 1}`);
      SOUNDS.power();
      cheer();
    } else {
      burst(item.x, y, PARTY[combo % PARTY.length], `+${item.worth ?? 1}`);
      SOUNDS.fruit();
    }
  } else if (item.kind === 'power') {
    superLeft = superTime();
    burst(item.x, y, '#fff', 'SÜPER GÜÇ!');
    SOUNDS.power();
    cheer();
  } else if (superLeft > 0) {
    burst(item.x, y, '#7fb83a', 'PUF!');      // süper güçteyken kötüler zarar vermez
    SOUNDS.fruit();
  } else if (safeLeft <= 0) {
    hearts--;
    combo = 0;
    safeLeft = 1.5;
    const sticky = item.look === 'sakiz' && mode === 'catch';
    if (sticky) stickyLeft = SETTINGS.stickySeconds;
    burst(item.x, y, sticky ? '#ff6fc0' : '#7fb83a', sticky ? 'YAPIŞTIN!' : 'ÖÖÖ!');
    SOUNDS.hit();
  }
  if (isBoss() && item.kind === 'fruit') {
    bossOuch = 0.25;
    burst(bossX(), bossY(), '#8fbf4d');
  }
  updateHud();
  if (caught >= goal()) winLevel();
  else if (hearts <= 0) loseLevel();
}

function updateSparks(dt) {
  for (const s of sparks) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    if (!s.text) s.vy += 400 * dt;
    s.life -= dt;
  }
  sparks = sparks.filter((s) => s.life > 0);
}

// ---------- BÖLÜM SONU ----------
let onMessageButton = () => {};
function showMessage({ title, text, button, hero, action, next = 'message', mood = 'happy', stars = 0 }) {
  $('msgTitle').textContent = title;
  $('msgText').textContent = text;
  $('msgStars').hidden = !stars;
  $('msgStars').textContent = `⭐ +${stars} yıldız! (Toplam ${save.stars})`;
  $('msgButton').textContent = button;
  showLive($('msgHero'), hero, 170, mood);
  onMessageButton = action;
  setState(next);
}

function saveBest() {
  save.best = Math.max(save.best, total);
  store();
}

function winLevel() {
  SOUNDS.win();
  for (let i = 0; i < 12; i++) burst(Math.random() * W, Math.random() * H * 0.6, PARTY[i % PARTY.length]);
  const fresh = unlockNext(SETTINGS.newHeroes);
  const isNew = fresh.length > 0;
  const stars = addStars(REWARDS.win + REWARDS.hard[save.difficulty]);
  saveBest();
  const hero = fresh[0] ?? currentHero();
  showMessage({
    title: isBoss() ? `${bossName()} kaçtı! ${mode === 'run' ? '🎃' : '👑'}🎉` : `${level}. Bölüm Tamam! 🎉`,
    text: isNew ? `Yeni kahraman: ${fresh.map((h) => h.name).join(' ve ')}!` : mode === 'match' ? `Maçı ${myGoals} - ${rivalGoals} kazandın!` : mode === 'saha' ? `Maçı ${pitch.score[0]} - ${pitch.score[1]} kazandın!` : mode === 'race' ? `Yarışı ${place}. bitirdin!` : `Toplam ${total} meyve topladın!`,
    button: '▶ DEVAM',
    hero,
    mood: 'cheer',
    stars,
    action: () => { level++; keepLevel(); startLevel(); },
  });
  setTimeout(() => heroVoice(hero), 1000);   // zafer müziğinden sonra kahraman kendi sesiyle sevinir
}

function loseLevel() {
  SOUNDS.lose();
  saveBest();
  showMessage({
    title: 'Az kaldı! 💪',
    stars: addStars(REWARDS.lose),
    text: mode === 'match' ? `Maç ${myGoals} - ${rivalGoals} bitti. Rövanş?` : mode === 'saha' ? `Maç ${pitch.score[0]} - ${pitch.score[1]} bitti. Rövanş?` : mode === 'race' ? `${place}. oldun. ${raceGoal()}` : `${total} meyve topladın!`,
    button: '🔄 TEKRAR',
    hero: currentHero(),
    action: () => { total -= mode === 'match' ? 0 : caught; startLevel(); },
  });
}

/** fromNet: online maçta karşı taraf durdurdu. */
function pause(fromNet = false) {
  if (state !== 'play') return;
  if (net && fromNet !== true) netSend({ t: 'pause' });
  showMessage({
    title: 'Mola ⏸',
    text: mode === 'match' && duo ? 'Kahramanlar sizi bekliyor!' : 'Kahramanın seni bekliyor!',
    button: '▶ DEVAM',
    hero: mode === 'match' && duo && !net ? duoHero(0) : currentHero(),
    action: () => (net ? netResume() : setState('play')),
    next: 'pause',
  });
}

// ---------- ÇİZİM ----------
function drawBackground() {
  if (mode === 'race' && state !== 'menu') return drawRoad();
  if (mode === 'fly' && state !== 'menu') return drawFlySky();
  if (mode === 'saha' && state !== 'menu') return;   // saha kendi zeminini çizer
  const place = world();
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, place.sky[0]);
  sky.addColorStop(1, place.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(-W, -H * 3, W * 3, H * 7);   // online sahanın çevresinde kalan yerler de boyanır
  if (place.night) {
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 40; i++) {
      const twinkle = 1.2 + Math.sin(time * 3 + i) * 0.8;
      ctx.beginPath(); ctx.arc((i * 137.5) % W, (i * 71.3) % (H * 0.65), twinkle, 0, 7); ctx.fill();
    }
  }
  if (place.rainbow) {
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = heroSize * 0.12;
    ['#ff4d5e', '#ff9a1f', '#ffe14d', '#3ccf5a', '#3d8bff', '#9a5cff'].forEach((color, i) => {
      ctx.strokeStyle = color;
      ctx.beginPath(); ctx.arc(W * 0.5, groundY(), Math.min(W * 0.55, H * 0.6) - i * ctx.lineWidth, Math.PI, 0); ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = place.sun;
  ctx.beginPath(); ctx.arc(W * 0.82, H * 0.2, heroSize * 0.4, 0, 7); ctx.fill();
  // Bulutlar
  ctx.fillStyle = place.night ? 'rgba(255,255,255,.25)' : 'rgba(255,255,255,.85)';
  for (let i = 0; i < 4; i++) {
    const x = ((i * 0.31 * W + time * 8 * (1 + i * 0.3)) % (W + 160)) - 80;
    const y = H * (0.12 + i * 0.1);
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, 7); ctx.arc(x + 26, y - 10, 28, 0, 7); ctx.arc(x + 56, y, 22, 0, 7);
    ctx.fill();
  }
  // Şehir ve çimen
  const ground = groundY();
  const wide = Math.max(60, W / 12);
  for (let i = 0; i * wide < W; i++) {
    const h = H * (0.12 + ((i * 37) % 11) / 70);
    ctx.fillStyle = place.city[i % place.city.length];
    ctx.fillRect(i * wide, ground - h, wide - 8, h);
    ctx.fillStyle = place.night ? '#ffe98a' : 'rgba(255,255,255,.6)';
    for (let row = 0; row < 3; row++) for (let col = 0; col < 2; col++) ctx.fillRect((i + 0.2 + col * 0.35) * wide, ground - h + 14 + row * 24, wide * 0.16, 11);
  }
  ctx.fillStyle = place.grass;
  ctx.fillRect(-W, ground, W * 3, H * 4);
  ctx.fillStyle = place.edge;
  ctx.fillRect(-W, ground, W * 3, 7);
  if (mode === 'run' && state !== 'menu') {
    // Kayan çimen çizgileri koşma hissi verir.
    const gap = heroSize * 0.8;
    for (let x = -(distance % gap); x < W; x += gap) ctx.fillRect(x, ground + 14, gap * 0.4, 6);
  }
}

function drawText(text, x, y, size, color) {
  ctx.font = `bold ${size}px "Comic Sans MS", "Chalkboard SE", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = size / 5;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function drawItem(item) {
  if (item.big) return drawObstacle(ctx, item.look, item.x, groundY(), heroSize, time + item.spin, item);
  if (item.kind === 'villain') {
    if (item.look === 'hayalet') ctx.globalAlpha = 0.2 + 0.8 * Math.max(0, Math.sin(time * 3.5 + item.spin));
    drawVillain(ctx, item.look, item.x, item.y, item.size * 1.15, time + item.spin);
    ctx.globalAlpha = 1;
    return;
  }
  ctx.save();
  ctx.translate(item.x, item.y);
  if (item.kind === 'power') {
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.beginPath(); ctx.arc(0, 0, item.size * (0.62 + Math.sin(time * 8) * 0.06), 0, 7); ctx.fill();
  }
  ctx.rotate(Math.sin(time * 2 + item.spin) * 0.25);
  ctx.font = `${item.size * 0.9}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#000';
  ctx.fillText(item.kind === 'power' ? '⚡' : item.look, 0, 0);
  ctx.restore();
}

/** Karanlık bölüm: kahramanın çevresi aydınlık, gerisi loş. */
function drawDark() {
  const run = mode === 'run', s = heroSize;
  const x = heroX + (run ? s * 1.6 : 0), y = run ? groundY() - s * 1.3 : mode === 'fly' ? flyY() - s * 1.2 : H - s * 2.2, r = s * (run ? 4 : 3.4);
  const light = ctx.createRadialGradient(x, y, r * 0.45, x, y, r);
  light.addColorStop(0, 'rgba(12,8,45,0)');
  light.addColorStop(1, 'rgba(12,8,45,.84)');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, W, H);
}

function drawPlayer() {
  const run = mode === 'run';
  const y = run ? groundY() - heroSize * 0.45 - air : H - heroSize * 0.6;
  const by = basketY();
  const s = heroSize;
  if (superLeft > 0) {
    // Güç bitmek üzereyken halka yanıp söner.
    if (superLeft > 1.5 || Math.floor(time * 8) % 2) {
      ctx.strokeStyle = '#ffd21f';
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(heroX, y - s * 0.15, s * 0.85, 0, 7); ctx.stroke();
    }
  }
  ctx.globalAlpha = safeLeft > 0 && Math.floor(time * 10) % 2 ? 0.4 : 1;
  if (run) {
    const stride = air > 0 ? 0.8 : Math.sin(distance / (heroSize * 0.14));
    // Eğilince kahraman, ayakları yerdeyken basıklaşır.
    ctx.save();
    ctx.translate(heroX, y + s * 0.45);
    if (ducking()) ctx.scale(1.15, 0.55);
    drawJetpack(ctx, 0, -s * 0.45, s, time, flying);
    drawHero(ctx, currentHero(), 0, -s * 0.45, s, time, heroMood(safeLeft > 0), stride);
    ctx.restore();
    if (fuel < SETTINGS.jetSeconds) {
      // Yakıt göstergesi
      const w = s * 0.8, top = Math.max(64, y - s * 0.72);
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.roundRect(heroX - w / 2 - 3, top - 3, w + 6, 14, 7); ctx.fill();
      ctx.fillStyle = fuel > 0.5 ? '#3ccf5a' : '#ff3d4f';
      ctx.fillRect(heroX - w / 2, top, (w * fuel) / SETTINGS.jetSeconds, 8);
    }
    ctx.globalAlpha = 1;
    return;
  }
  // Kollar
  ctx.strokeStyle = INK;
  ctx.lineWidth = s * 0.06;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(heroX - s * 0.3, y); ctx.lineTo(heroX - s * 0.4, by + s * 0.22);
  ctx.moveTo(heroX + s * 0.3, y); ctx.lineTo(heroX + s * 0.4, by + s * 0.22);
  ctx.stroke();
  drawHero(ctx, currentHero(), heroX, y, s, time, heroMood(safeLeft > 0));
  if (stickyLeft > 0) shape(ctx, '#ff6fc0', (p) => { p.ellipse(heroX, H - s * 0.12, s * 0.5, s * 0.1, 0, 0, 7); });
  // Sepet
  ctx.save();
  ctx.translate(heroX, by);
  ctx.scale((s / 100) * (has('wide') ? 1.4 : 1), s / 100);
  shape(ctx, '#d99545', (p) => { p.moveTo(-52, 0); p.lineTo(52, 0); p.lineTo(40, 30); p.lineTo(-40, 30); p.closePath(); });
  shape(ctx, '#f0b869', (p) => { p.roundRect(-56, -5, 112, 11, 5); });
  ctx.restore();
  ctx.globalAlpha = 1;
}

function draw() {
  drawBackground();
  if (state === 'menu') return;
  if (mode === 'match') drawMatch();
  else if (mode === 'race') drawRace();
  else if (mode === 'fly') drawFly();
  else if (mode === 'saha') drawSaha();
  else {
    if (isBoss() && mode === 'catch') {
      // Atmadan hemen önce titrer, meyve toplanınca büzülür.
      const shake = throwIn < 0.5 ? Math.sin(time * 60) * 5 : 0;
      drawVillain(ctx, 'kral', bossX() + shake, bossY(), heroSize * (bossOuch > 0 ? 1.1 : 1.35), time);
    }
    items.forEach(drawItem);
    if (isBoss() && mode === 'run') {   // Hırçın Kabak sağda zıplar; attıkları arkasından çıkar
      const shake = throwIn > 0 ? Math.sin(time * 60) * 5 : 0;
      drawVillain(ctx, 'kabak', bossX() + shake, bossY(), heroSize * (bossOuch > 0 ? 1.15 : 1.4), time);
    }
    for (const item of items) if (item.hint && (level <= (item.gap ? 4 : 2) || (item.boss && level === SETTINGS.bossEvery))) drawText(item.hint, item.x - (item.gap ? item.half + 1 : 0) * heroSize, groundY() - heroSize * 2.75, heroSize * 0.24, '#ffe14d');
    drawPlayer();
    if (twist() === 'karanlik') drawDark();
  }
  for (const s of sparks) {
    ctx.globalAlpha = Math.min(1, s.life * 2);
    if (s.text) {
      const size = heroSize * 0.28;
      ctx.font = `bold ${size}px "Comic Sans MS", sans-serif`;
      const half = ctx.measureText(s.text).width / 2 + 8;
      drawText(s.text, Math.max(half, Math.min(W - half, s.x)), s.y, size, '#fff');
    } else {
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, 6, 0, 7); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function paintHero(target, hero, size, t = 0, mood = 'happy') {
  if (target.width !== size * 2) target.width = target.height = size * 2;
  const c = target.getContext('2d');
  c.clearRect(0, 0, size * 2, size * 2);
  // Uçanların kanadı, balonu taşmasın diye biraz küçük çizilir.
  drawHero(c, hero, size, size * (hero.fly ? 1.11 : 1), size * (hero.fly ? 1.43 : 1.8), t, mood);
}

// Menüde seçili kahraman ve bölüm sonundaki kahraman canlı durur: her karede yeniden çizilir.
let live = null, liveTime = 0;
function showLive(canvas, hero, size, mood = 'happy') {
  live = { canvas, hero, size, mood, cheerUntil: 0 };
  paintHero(canvas, hero, size, liveTime, mood);
}
function animateLive(dt) {
  liveTime += dt;
  if (!live || state === 'play') return;
  paintHero(live.canvas, live.hero, live.size, liveTime, liveTime < live.cheerUntil ? 'cheer' : live.mood);
}

// ---------- MENÜ ----------
/** Kahraman düğmeleri. open: kaç çizili kahraman açık, onPick: seçilen numarayla çağrılır, onBuy: kilitliye dokununca. */
function heroButtons({ open, selected, powers, onPick, onBuy }) {
  const buttons = HEROES.map((hero, i) => {
    const locked = heroLocked(i, open);
    const button = document.createElement('button');
    button.className = `hero${locked ? ' locked' : ''}${i === selected ? ' selected' : ''}`;
    button.disabled = locked && !onBuy;
    const picture = document.createElement('canvas');
    if (i === selected) showLive(picture, hero, 80);
    else paintHero(picture, hero, 80);
    button.append(picture, locked ? '🔒 ???' : hero.name);
    if (powers || locked) {
      const power = document.createElement('small');
      power.textContent = locked ? (onBuy ? `⭐ ${REWARDS.heroPrice} ile aç` : 'Bölüm geç, aç!') : POWERS[hero.power];
      button.append(power);
    }
    button.onclick = () => (locked ? onBuy(i) : onPick(i));
    return button;
  });
  // Çocuğun tasarladığı kahramanlar en üstte durur.
  return [...buttons.slice(DRAWN_COUNT, READY_COUNT), ...buttons.slice(0, DRAWN_COUNT), ...buttons.slice(READY_COUNT)];
}

function buildMenu() {
  const hero = currentHero();
  showLive($('heroBig'), hero, 70);
  $('heroName').textContent = hero.name;
  $('heroPower').textContent = POWERS[hero.power] ?? '';
  $('levels').replaceChildren(...DIFFICULTIES.map((option, i) => {
    const button = document.createElement('button');
    button.textContent = option.name;
    button.className = option === difficulty() ? 'selected' : '';
    button.onclick = () => { save.difficulty = i; store(); SOUNDS.fruit(); buildMenu(); };
    return button;
  }));
  $('best').textContent = save.best ? `🏆 Rekor: ${save.best} meyve` : '';
  updateStars();
}

/** Kahraman seçme ekranı: kilitli kahramanlar yıldızla açılabilir. */
function buildHeroPick() {
  $('pickTitle').textContent = '🦸 Kahramanını seç!';
  $('pickTitle').style.color = '';
  $('pickHint').textContent = `⭐ ${save.stars} yıldızın var. Kilitli kahramanı ${REWARDS.heroPrice} yıldızla açabilirsin!`;
  const pickHero = (i) => {
    save.hero = i;
    store();
    heroVoice(HEROES[i]);
    openMenu();
    live.cheerUntil = liveTime + 1.2;   // seçilen kahraman sevinir
  };
  $('pickHeroes').replaceChildren(...heroButtons({
    open: save.unlocked, selected: save.hero, powers: true,
    onPick: pickHero,
    onBuy: (i) => buyHero(i, () => { buildHeroPick(); setTimeout(() => pickHero(i), 1600); }),
  }));
}

function openMenu() {
  closeNet();
  closeSahaNet();
  buildMenu();
  setState('menu');
}

/** İki kişilik maç: önce mavi (0), sonra kırmızı (1) oyuncu seçer, maç başlar. Yarışta ('car') araba seçilir. */
let picking = 0;
function buildPick() {
  if (picking === 'hero') return buildHeroPick();
  if (picking === 'car' || picking === 'netcar') return buildCarPick();
  const player = DUO.players[picking];
  $('pickTitle').textContent = `${player.icon} ${player.name} oyuncu`;
  $('pickTitle').style.color = player.color;
  $('pickHint').textContent = picking === 0 ? '👈 Solda oynar. Kahramanını seç!' : 'Sağda oynar. Kahramanını seç! 👉';
  $('pickHeroes').replaceChildren(...heroButtons({
    open: Math.max(save.unlocked, DUO.openHeroes), selected: save.duo[picking], powers: false,
    onPick: (i) => {
      save.duo[picking] = i;
      store();
      heroVoice(HEROES[i]);
      if (picking === 1) return play('match', true);
      openPick(1);
    },
  }));
}
function buildCarPick() {
  const online = picking === 'netcar';
  $('pickTitle').textContent = online ? (raceNet === 'make' ? '🏠 Oda kur: arabanı seç' : '🔑 Koda gir: arabanı seç') : '🏎️ Arabanı seç!';
  $('pickTitle').style.color = '';
  $('pickHint').textContent = online ? `Sürücü: ${currentHero().name}. Arabanı seç!` : `Sürücü: ${currentHero().name}. ${raceGoal()}`;
  $('pickHeroes').replaceChildren(...CARS.map((car, i) => {
    const button = document.createElement('button');
    button.className = `hero${car === raceCar() ? ' selected' : ''}`;
    const picture = document.createElement('canvas');
    picture.width = picture.height = 160;
    const c = picture.getContext('2d');
    drawCar(c, car, 80, 82, 88);
    drawHero(c, currentHero(), 80, 86, 70);
    button.append(picture, car.name);
    button.onclick = () => { save.car = i; store(); if (!online) return play('race'); $('pick').hidden = true; onlineGame = 'race'; if (raceNet === 'make') { SOUNDS.power(); makeRoom(); } else { SOUNDS.fruit(); openCode(); } };
    return button;
  }));
}
function openPick(n) {
  picking = n;
  $('raceOnline').hidden = n !== 'car';
  buildPick();
  $('menu').hidden = true;
  $('pick').hidden = false;
  $('pick').scrollTop = 0;
}

/** Tek kişilik oyunda ulaşılan bölümü kaydeder; kahraman değişince veya menüye dönünce kaybolmaz. */
function keepLevel() {
  if (duo || net) return;
  save.reached[mode] = Math.max(save.reached[mode] ?? 1, level);
  store();
}

function play(newMode, twoPlayers = false) {
  mode = newMode;
  duo = twoPlayers;
  level = duo ? 1 : save.reached[mode] ?? 1;   // kaldığı bölümden devam; iki kişilik maç baştan
  total = 0;
  SOUNDS.power();
  startLevel();
}
$('playCatch').onclick = () => play('catch');
$('playRun').onclick = () => play('run');
$('playFly').onclick = () => play('fly');
$('changeHero').onclick = () => { SOUNDS.fruit(); openPick('hero'); };
$('playRace').onclick = () => { SOUNDS.fruit(); openPick('car'); };
setupOnline();
setupRewards();
setupSaha();
setupVoice();
$('pickBack').onclick = () => (picking === 1 ? openPick(0) : picking === 0 ? openMatchSetup() : picking === 'netcar' ? openPick('car') : openMenu())   // kahraman ve araba seçiminden menüye;
$('msgButton').onclick = () => onMessageButton();
$('msgMenu').onclick = openMenu;
$('pause').onclick = pause;
const showSound = () => { $('sound').textContent = save.muted ? '🔇' : '🔊'; };
$('sound').onclick = () => { save.muted = !save.muted; store(); showSound(); SOUNDS.fruit(); };

// ---------- KONTROLLER: parmak, fare veya ok tuşları; atlamak için dokun, boşluk veya yukarı ok ----------
// Engel atlamada basılı tutmak jetpack'i çalıştırır; EĞİL düğmesi veya aşağı ok eğilmek içindir.
// İki kişilikte her parmak, ilk dokunduğu yarının oyuncusunu yönetir.
// Klavyede mavi: A, D ve W; kırmızı: sol, sağ ve yukarı ok.
const fingers = new Map();   // pointerId -> 0 (mavi, sol) | 1 (kırmızı, sağ)
const twoPlay = () => mode === 'match' && duo && !net;   // aynı tablette iki kişi
const follow = (event) => {
  if (state !== 'play') return;
  if (twoPlay() && fingers.get(event.pointerId) === 1) rival.targetX = fieldX(event.clientX);
  else if (!twoPlay() || fingers.has(event.pointerId)) targetX = fieldX(event.clientX);
};
canvas.addEventListener('pointerdown', (event) => {
  if (state === 'play' && twoPlay()) fingers.set(event.pointerId, event.clientX < W / 2 ? 0 : 1);
  if (state === 'play' && mode === 'run') flyFinger = event.pointerId;
  follow(event);
  jump(twoPlay() && fingers.get(event.pointerId) === 1 ? rival : myPlayer());
});
canvas.addEventListener('pointermove', follow);
for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, (event) => {
  fingers.delete(event.pointerId);
  if (event.pointerId === flyFinger) flyFinger = null;
  if (event.pointerId === duckFinger) duckFinger = null;
});
$('duck').addEventListener('pointerdown', (event) => { event.preventDefault(); duckFinger = event.pointerId; });
$('duck').addEventListener('contextmenu', (event) => event.preventDefault());
window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowDown') keys.down = true;
  if (event.key === ' ' || event.key === 'ArrowUp') keys.up = true;
  if (event.code === 'KeyA') keys.a = true;
  if (event.code === 'KeyD') keys.d = true;
  if (event.code === 'KeyW' && mode === 'match' && duo && !event.repeat) jump(myPlayer());
  if (event.key === 'ArrowLeft') keys.left = true;
  if (event.key === 'ArrowRight') keys.right = true;
  if (event.key === 'Escape') pause();
  if ((event.key === ' ' || event.key === 'ArrowUp') && state === 'play') {
    event.preventDefault();
    if (!event.repeat) jump(twoPlay() && event.key === 'ArrowUp' ? rival : myPlayer());
  }
});
window.addEventListener('keyup', (event) => {
  if (event.key === 'ArrowDown') keys.down = false;
  if (event.key === ' ' || event.key === 'ArrowUp') keys.up = false;
  if (event.code === 'KeyA') keys.a = false;
  if (event.code === 'KeyD') keys.d = false;
  if (event.key === 'ArrowLeft') keys.left = false;
  if (event.key === 'ArrowRight') keys.right = false;
});
window.addEventListener('blur', () => {
  for (const key in keys) keys[key] = false;
  flyFinger = duckFinger = null;
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
window.addEventListener('resize', resize);

// ---------- ANA DÖNGÜ ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state === 'play') update(dt);
  else if (state === 'menu') time += dt;
  netTick(dt);
  sahaNetTick(dt);
  if (state !== 'pause') updateSparks(dt);
  animateLive(dt);
  draw();
  requestAnimationFrame(frame);
}

// İnternetteki sürüm ilk açılıştan sonra internetsiz de çalışsın (cevrimdisi.js).
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('cevrimdisi.js').catch(() => {});

resize();
showSound();
openMenu();
if (giftReady()) setTimeout(() => { if (state === 'menu' && !$('menu').hidden) openGift(); }, 700);   // günün ilk açılışında hediye
loadPhotos(() => {
  buildMenu();
  if (!$('pick').hidden) buildPick();
});
requestAnimationFrame(frame);
