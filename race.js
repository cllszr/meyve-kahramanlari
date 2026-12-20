// ---------- YARIŞ MODU: kuş bakışı yolda üç kötüyle yarış. Can yoktur, çarpan yavaşlar. ----------
// Uzunluklar "araba eni" cinsindendir: lane() bir arabanın ekrandaki enidir. x: yolun ortasına uzaklık, pos: gidilen yol.
const RACE = {
  seconds: 38,       // yarış yaklaşık kaç saniye sürer
  speedStep: 0.25,   // her bölümde hızlanma
  maxStep: 2,
  steer: 6.5,        // direksiyon hızı
  turbo: 2.2,        // turbo kaç saniye sürer
  turboSpeed: 1.45,
  fruits: 5,         // kaç meyvede bir turbo kazanılır
  road: 2.75,        // yolun yarı genişliği
};
// Arabalar yalnızca renk olarak farklıdır. Yeni renk eklemek için bir satır ekleyin.
const CARS = [
  { name: 'Kırmızı', color: '#f0263c', stripe: '#ffffff' },
  { name: 'Mavi', color: '#2f7bff', stripe: '#ffe14d' },
  { name: 'Sarı', color: '#ffd21f', stripe: '#1b2a59' },
  { name: 'Yeşil', color: '#2fbf4a', stripe: '#ffffff' },
  { name: 'Mor', color: '#9a4dff', stripe: '#ffd21f' },
  { name: 'Pembe', color: '#ff6fc0', stripe: '#ffffff' },
  { name: 'Turuncu', color: '#ff8a1f', stripe: '#1b2a59' },
  { name: 'Gece', color: '#3a4468', stripe: '#3cf0d0' },
  { name: 'Gökkuşağı', rainbow: ['#ff4d5e', '#ff9a1f', '#ffe14d', '#3ccf5a', '#3d8bff', '#9a5cff'], color: '#ffffff', stripe: '#ffffff' },
];
// Yoldaki engeller. half: yarı genişlik, slow: çarpınca kalan hız, spin: kaç saniye döner, from: ilk çıktığı bölüm.
const ROAD_THINGS = {
  koni: { from: 1, half: 0.3, slow: 0.55 },
  lastik: { from: 1, half: 0.4, slow: 0.4 },
  yag: { from: 1, half: 0.5, slow: 0.7, spin: 0.9, stays: true },
  bariyer: { from: 2, half: 1.05, slow: 0.3 },
  varil: { from: 3, half: 0.4, slow: 0.4, moves: 1.3 },   // yolda sağa sola yuvarlanır
};

let racer, racers = [], track = [], trackLength = 0, countdown = 0, place = 1, raceFruits = 0;
const lane = () => Math.min(W / 6.6, H / 8.5);
const roadX = (x) => W / 2 + x * lane();
const roadY = (pos) => H * 0.76 - (pos - racer.pos) * lane();
const raceCar = () => CARS[save.car] ?? CARS[0];
const raceSpeed = () => difficulty().race + Math.min(RACE.maxStep, (level - 1) * RACE.speedStep);
const raceGoal = () => net ? 'Arkadaşını geç! 🏁' : ['', 'Birinci ol! 🏆', "İlk 2'ye gir!", "İlk 3'e gir!"][difficulty().place];
const racePlace = () => 1 + racers.filter((car) => car !== racer && car.pos > racer.pos).length;

// Online yarış: racers[0] odayı kuran, racers[1] arkadaşı, kalanlar kötüler. Herkes kendi arabasını kendi
// cihazında sürer, kötüleri odayı kuran yönetir. İki cihaz da yolu aynı sayıdan (net.seed) kurar, yol aynı olur.
const ownCar = (car) => !net || car === racer || (net.host && car.bot);
const friendCar = () => (net ? racers[net.host ? 1 : 0] : null);
let raceTime = 0, trackRandom = Math.random;
/** Aynı sayıdan her cihazda aynı "rastgele" diziyi üretir. */
function seededRandom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function startRace() {
  const taken = net ? net.cars.map((n) => CARS[n]) : [raceCar()];
  const colors = CARS.filter((car) => !taken.includes(car));
  const makeCar = (x, more) => ({ x, aim: x, pos: 0, speed: 0, side: 0, spin: 0, turbo: 0, safe: 0, shield: 0, done: 0, ...more });
  const villains = (net ? [-0.7, 0.7] : [-2.1, -0.7, 0.7]).map((x, i) => makeCar(x, {
    bot: true, n: net ? i + 2 : i,
    look: VILLAIN_LOOKS[(level - 1 + i) % VILLAIN_LOOKS.length],
    car: colors[(level + i * 3) % colors.length],
    skill: difficulty().rival + Math.min(0.04, (level - 1) * 0.004) - i * 0.03,
  }));
  if (net) {
    racers = [makeCar(-2.1, { car: taken[0] }), makeCar(2.1, { car: taken[1] }), ...villains];
    racer = racers[net.host ? 0 : 1];
    friendCar().hero = HEROES[net.heroes[net.host ? 1 : 0]];   // bağlantı kopsa da çizilebilsin
  } else {
    racer = makeCar(2.1, { shield: has('heart') ? 2 : 0, car: raceCar() });
    racers = [...villains, racer];
  }
  trackRandom = net ? seededRandom(net.seed) : Math.random;
  targetX = roadX(racer.x);
  trackLength = raceSpeed() * RACE.seconds;
  countdown = 3;
  raceTime = 0;
  place = 1;
  raceFruits = 0;
  buildTrack();
}

/** Bütün yolu baştan kurar. Her sırada geçecek en az bir boşluk kalır. */
function buildTrack() {
  track = [];
  const kinds = Object.keys(ROAD_THINGS).filter((kind) => ROAD_THINGS[kind].from <= threat());
  const pick = (list) => list[Math.floor(trackRandom() * list.length)];
  const add = (kind, x, pos, more) => track.push({
    ...ROAD_THINGS[kind], ...more, id: track.length, kind, x, home: x, pos, phase: trackRandom() * 6,
    unseen: racers.map(() => trackRandom() < difficulty().blind),   // bazı rakipler bu engeli fark etmez
  });
  const gap = (Math.max(4.2, 6 - level * 0.15) / Math.sqrt(difficulty().crowd)) * (raceSpeed() / 7);
  const padChance = (has('bolt') ? 0.2 : 0.1) * (twist() === 'roket' ? 2.5 : 1);
  for (let pos = 14; pos < trackLength - 6; pos += gap) {
    let kind = pick(kinds);
    if (twist() === 'yagmur' && trackRandom() < 0.3) kind = 'yag';
    const { half, moves = 0 } = ROAD_THINGS[kind];
    if (half < 1 && !moves && trackRandom() < Math.min(0.6, 0.1 + threat() * 0.06)) {   // iki engel, arası boş
      add(kind, -1.1 - trackRandom() * 1.2, pos);
      add(pick(['koni', 'lastik']), 1.1 + trackRandom() * 1.2, pos);
    } else add(kind, (trackRandom() - 0.5) * 2 * (RACE.road - half - moves), pos);
    const x = (trackRandom() - 0.5) * 4.2, middle = pos + gap / 2;
    if (trackRandom() < padChance) add('turbo', x, middle, { half: 0.5 });
    else if (trackRandom() < 0.65) {
      for (const step of [-0.5, 0.5]) {
        add('meyve', x, middle + step, { half: 0.45, look: pick(FRUITS), worth: 1, ...(twist() === 'altin' && trackRandom() < 0.25 ? GOLD : {}) });
      }
    }
  }
}

function giveTurbo(car) {
  car.turbo = RACE.turbo * (car === racer && has('long') ? 1.6 : 1);
  if (car !== racer) return;
  burst(roadX(car.x), roadY(car.pos), '#ffd21f', '🚀 TURBO!');
  SOUNDS.power();
  cheer();
}

function touchThing(car, thing) {
  const mine = car === racer, x = roadX(thing.x), y = roadY(thing.pos);
  if (net && thing.kind !== 'meyve' && !thing.stays) net.gone.push(thing.id);   // meyveler herkese ayrıdır
  if (thing.kind === 'meyve') {
    if (!mine) return;   // meyveler yalnızca senin
    thing.gone = true;
    caught += thing.worth;
    total += thing.worth;
    raceFruits += thing.worth;
    burst(x, y, PARTY[caught % PARTY.length], `+${thing.worth}`);
    SOUNDS.fruit();
    if (raceFruits >= RACE.fruits) {
      raceFruits -= RACE.fruits;
      giveTurbo(car);
    }
    return;
  }
  if (thing.kind === 'turbo') {
    thing.gone = true;
    giveTurbo(car);
    return;
  }
  if (car.safe > 0) return;
  const seen = y > -50 && y < H + 50;
  thing.gone = !thing.stays;
  car.safe = 1.2;
  if (car.turbo > 0 || car.shield > 0) {   // turbodayken veya kalkanla engeller zarar vermez
    if (car.turbo <= 0) car.shield--;
    if (seen) burst(x, y, '#ffd21f', mine ? (car.turbo > 0 ? 'PUF!' : '❤️ KALKAN!') : '');
    if (mine) SOUNDS.fruit();
    return;
  }
  car.speed *= thing.slow;
  car.spin = thing.spin ?? 0;
  if (seen) burst(x, y, thing.kind === 'yag' ? '#3a3157' : '#ff8a1f', mine ? (thing.spin ? 'KAYDIN!' : 'GÜM!') : '');
  if (mine) SOUNDS.hit();
}

/** Rakip önündeki engelin boş tarafına kırar; Zor ve Efsane'de turboya da gider (bol turbo bölümü hariç). */
function steerRival(car) {
  const look = car.speed * 0.8 + 1.5, edge = RACE.road - 0.5;
  let danger = null, pad = null;
  for (const thing of track) {
    const ahead = thing.pos - car.pos;
    if (thing.gone || ahead < -0.5 || ahead > look) continue;
    if (thing.kind === 'turbo') pad ??= thing;
    else if (thing.kind !== 'meyve' && !thing.unseen[car.n] && Math.abs(thing.x - car.aim) < thing.half + 0.6) danger ??= thing;
  }
  if (danger) {
    const room = danger.half + 0.75;
    car.aim = danger.x + (danger.x > car.x ? -room : room);
    if (Math.abs(car.aim) > edge) car.aim = danger.x - Math.sign(danger.x) * room;
  } else if (pad && save.difficulty >= 2 && twist() !== 'roket') car.aim = pad.x;
  car.aim = Math.max(-edge, Math.min(edge, car.aim));
}

function moveCar(car, dt) {
  for (const timer of ['spin', 'turbo', 'safe']) car[timer] = Math.max(0, car[timer] - dt);
  let top = raceSpeed();
  if (car !== racer) {
    // Çok öne geçen rakip biraz bekler, çok geride kalan hızlanır; yarış hep çekişmeli olur.
    const lead = car.pos - Math.max(racer.pos, friendCar()?.pos ?? 0);
    top *= car.skill * (has('slow') ? 0.96 : 1) * (lead > 9 ? 0.92 : lead < -9 ? 1.05 : 1);
    steerRival(car);
  }
  if (car.turbo > 0) top *= RACE.turboSpeed;
  if (car.done) top = 0;   // online yarışta bitiren araba çizginin ötesinde durur
  car.speed += (top - car.speed) * Math.min(1, dt * (car.turbo > 0 ? 4 : 1.5));
  car.pos += car.speed * dt;
  // Direksiyon: kayarken tutmaz, yağmurda geç tepki verir.
  const limit = RACE.steer * (car === racer ? 1 : 0.6);
  const wanted = car.spin > 0 ? 0 : Math.max(-limit, Math.min(limit, (car.aim - car.x) * 12));
  car.side += (wanted - car.side) * Math.min(1, dt * (car === racer && twist() === 'yagmur' ? 6 : 18));
  if (twist() === 'ruzgar') car.x += Math.sin(time * 0.9) * 0.9 * dt;
  const edge = RACE.road - 0.45;
  car.x = Math.max(-edge, Math.min(edge, car.x + car.side * dt));
}

/** Arkadaşının arabası ve (katılan cihazda) kötüler: haber gelene kadar son hızlarıyla ilerler. */
function driftCar(car, dt) {
  for (const timer of ['spin', 'turbo']) car[timer] = Math.max(0, car[timer] - dt);
  const edge = RACE.road - 0.45;
  car.pos += car.speed * dt;
  car.x = Math.max(-edge, Math.min(edge, car.x + car.side * dt));
}

/** Arabalar birbirinin içinden geçmez: yan yana itişir, arkadan çarpan biraz yavaşlar. */
function bumpCars() {
  for (let i = 0; i < racers.length; i++) for (let j = i + 1; j < racers.length; j++) {
    const a = racers[i], b = racers[j];
    const dx = b.x - a.x, dy = b.pos - a.pos;
    if (Math.abs(dx) >= 0.92 || Math.abs(dy) >= 1.6) continue;
    const push = (0.92 - Math.abs(dx)) * 0.15 * (dx < 0 ? -1 : 1);
    if (ownCar(a)) a.x -= push;   // online yarışta herkes yalnızca kendi arabasını oynatır
    if (ownCar(b)) b.x += push;
    if (Math.abs(dy) < 1.1) continue;
    const [back, front] = dy > 0 ? [a, b] : [b, a];
    if (ownCar(back) && back.speed > front.speed) back.speed = Math.max(front.speed * 0.95, back.speed * 0.9);
  }
}

function updateRace(dt) {
  // Parmak, fare veya ok tuşları hedefi değiştirir, araba oraya kırar.
  const step = lane() * RACE.steer * dt, edge = RACE.road - 0.45;
  if (keys.left) targetX -= step;
  if (keys.right) targetX += step;
  targetX = Math.max(roadX(-edge), Math.min(roadX(edge), targetX));
  racer.aim = (targetX - W / 2) / lane();
  if (countdown > 0) {
    const before = Math.ceil(countdown);
    countdown -= dt;
    if (countdown <= 0) {
      SOUNDS.power();
      burst(W / 2, H * 0.5, '#ffd21f', 'BAŞLA!');
      if (has('start')) giveTurbo(racer);
    } else if (Math.ceil(countdown) !== before) SOUNDS.jump();
    return;
  }
  raceTime += dt;
  for (const car of racers) (ownCar(car) ? moveCar : driftCar)(car, dt);
  bumpCars();
  for (const thing of track) {
    if (thing.moves) thing.x = thing.home + Math.sin(time * 1.6 + thing.phase) * thing.moves;
    for (const car of racers) {
      if (thing.gone) break;
      if (!ownCar(car)) continue;
      const reach = thing.half + 0.4 + (thing.kind === 'meyve' && car === racer && has('wide') ? 0.6 : 0);
      if (Math.abs(thing.pos - car.pos) < 1 && Math.abs(thing.x - car.x) < reach) touchThing(car, thing);
    }
  }
  track = track.filter((thing) => !thing.gone && thing.pos > racer.pos - 25);
  if (!racer.done) place = racePlace();
  updateHud();
  if (net) return checkOnlineFinish();
  if (racer.pos < trackLength) return;
  if (place <= difficulty().place) winLevel();
  else loseLevel();
}

// ---------- ÇİZİM ----------
/** Kuş bakışı araba, burnu yukarı bakar. tilt: dönüş açısı, flame: turbo alevi */
function drawCar(c, car, x, y, size, tilt = 0, flame = false, t = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(size / 100, size / 100);
  if (flame) {
    for (const px of [-22, 22]) for (const [color, part] of [['#ff7a00', 1], ['#ffe14d', 0.55]]) {
      c.fillStyle = color;
      c.beginPath(); c.moveTo(px - 13 * part, 74); c.lineTo(px + 13 * part, 74); c.lineTo(px, 74 + (55 + Math.sin(t * 50 + px) * 12) * part); c.fill();
    }
  }
  for (const side of [-1, 1]) for (const wy of [-46, 46]) shape(c, '#2b2f42', (p) => { p.roundRect(side * 43 - 9, wy - 17, 18, 34, 6); });
  let paint = car.color;
  if (car.rainbow) {
    paint = c.createLinearGradient(0, -78, 0, 78);
    car.rainbow.forEach((color, i) => paint.addColorStop(i / (car.rainbow.length - 1), color));
  }
  shape(c, paint, (p) => {
    p.moveTo(-26, -78); p.quadraticCurveTo(0, -88, 26, -78);
    p.quadraticCurveTo(42, -70, 41, -40); p.lineTo(42, 66);
    p.quadraticCurveTo(40, 78, 26, 78); p.lineTo(-26, 78);
    p.quadraticCurveTo(-40, 78, -42, 66); p.lineTo(-41, -40);
    p.quadraticCurveTo(-42, -70, -26, -78);
  });
  c.fillStyle = car.stripe;
  c.fillRect(-12, -80, 8, 156);
  c.fillRect(4, -80, 8, 156);
  for (const side of [-1, 1]) shape(c, '#fff7c2', (p) => { p.ellipse(side * 27, -69, 8, 6, side * 0.5, 0, 7); });
  shape(c, '#bfeaff', (p) => { p.moveTo(-30, -28); p.quadraticCurveTo(0, -46, 30, -28); p.lineTo(32, 36); p.lineTo(-32, 36); p.closePath(); });
  shape(c, paint, (p) => { p.roundRect(-44, 64, 88, 13, 5); });
  c.restore();
}

function drawRoad() {
  const u = lane(), ground = world(), half = RACE.road * u, left = W / 2 - half;
  ctx.fillStyle = ground.grass;
  ctx.fillRect(0, 0, W, H);
  // Her şerit yoldaki yerine göre çizilir, böylece araba gittikçe aşağı kayar.
  const first = Math.floor(racer.pos - (H * 0.24) / u) - 1, last = Math.ceil(racer.pos + (H * 0.76) / u) + 1;
  ctx.fillStyle = 'rgba(255,255,255,.13)';
  for (let k = first; k <= last; k++) if (((k % 4) + 4) % 4 < 2) ctx.fillRect(0, roadY(k + 1), W, u);
  ctx.fillStyle = '#5d6480';
  ctx.fillRect(left, 0, half * 2, H);
  for (let k = first; k <= last; k++) {
    ctx.fillStyle = k % 2 ? '#f0263c' : '#fff';
    ctx.fillRect(left - u * 0.18, roadY(k + 1), u * 0.18, u + 1);
    ctx.fillRect(left + half * 2, roadY(k + 1), u * 0.18, u + 1);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    if (k % 2) for (const x of [-RACE.road / 3, RACE.road / 3]) ctx.fillRect(roadX(x) - u * 0.04, roadY(k + 1), u * 0.08, u);
  }
  // Başlangıç ve bitiş çizgisi
  for (const line of [0.9, trackLength]) {
    const y = roadY(line);
    if (y < -u || y > H + u * 2) continue;
    const size = (half * 2) / 12;
    for (let row = 0; row < 2; row++) for (let col = 0; col < 12; col++) {
      ctx.fillStyle = (row + col) % 2 ? '#fff' : '#1b2a59';
      ctx.fillRect(left + col * size, y - (row + 1) * size, size + 0.5, size + 0.5);
    }
    if (line === trackLength) drawText('🏁 BİTİŞ 🏁', W / 2, y - size * 3.4, u * 0.55, '#ffd21f');
  }
  // Yol kenarı: yerleri rastgele görünür ama hep aynıdır.
  const plants = ground.night ? ['🌲', '🍄', '🌲', '⭐'] : ['🌳', '🌻', '🌲', '🌷', '🏠'];
  for (let k = last + 1; k >= first - 1; k--) for (const side of [-1, 1]) {
    for (let col = 0; half + u * (0.4 + col * 1.6) < W / 2; col++) {
      const luck = Math.abs(Math.sin(k * 12.9 + side * 78.2 + col * 37.7) * 43758.5) % 1;
      if (luck < 0.3) drawEmoji(plants[Math.floor(luck * 1000) % plants.length], W / 2 + side * (half + u * (0.85 + col * 1.6 + luck)), roadY(k), u * 0.85);
    }
  }
}

function drawThing(thing) {
  const u = lane(), x = roadX(thing.x), y = roadY(thing.pos);
  if (y < -u * 2 || y > H + u * 2) return;
  if (thing.kind === 'meyve') {
    drawEmoji(thing.look, x, y, u * 0.62);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(u / 100, u / 100);
  if (thing.kind === 'koni') {
    shape(ctx, '#d9581a', (p) => { p.roundRect(-32, 18, 64, 14, 5); });
    shape(ctx, '#ff8a1f', (p) => { p.moveTo(-22, 20); p.lineTo(-6, -38); p.lineTo(6, -38); p.lineTo(22, 20); p.closePath(); });
    shape(ctx, '#fff', (p) => { p.moveTo(-15, -4); p.lineTo(-11, -18); p.lineTo(11, -18); p.lineTo(15, -4); p.closePath(); });
  } else if (thing.kind === 'lastik') {
    for (const [tx, ty] of [[-20, 12], [20, 12], [0, -18]]) {
      shape(ctx, '#2b2f42', (p) => { p.arc(tx, ty, 23, 0, 7); });
      shape(ctx, '#f4f6ff', (p) => { p.arc(tx, ty, 9, 0, 7); });
    }
  } else if (thing.kind === 'yag') {
    ctx.fillStyle = '#241c3d';
    ctx.beginPath(); ctx.ellipse(0, 0, 56, 34, 0.1, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(34, 22, 22, 15, 0, 0, 7); ctx.fill();
    ctx.lineWidth = 5;
    ['#ff6fc0', '#6fe3ff', '#ffe14d'].forEach((color, i) => { ctx.strokeStyle = color; ctx.beginPath(); ctx.ellipse(-8, -3, 34 - i * 9, 19 - i * 5, 0.1, 3.3, 5.6); ctx.stroke(); });
  } else if (thing.kind === 'bariyer') {
    for (const px of [-78, 78]) shape(ctx, '#8a93b5', (p) => { p.roundRect(px - 8, -24, 16, 56, 4); });
    shape(ctx, '#fff', (p) => { p.roundRect(-105, -20, 210, 34, 6); });
    ctx.fillStyle = '#f0263c';
    for (let i = 0; i < 5; i++) { const bx = -98 + i * 41; ctx.beginPath(); ctx.moveTo(bx, 12); ctx.lineTo(bx + 14, -18); ctx.lineTo(bx + 32, -18); ctx.lineTo(bx + 18, 12); ctx.fill(); }
  } else if (thing.kind === 'varil') {
    ctx.rotate(Math.sin(time * 1.6 + thing.phase) * 4);
    shape(ctx, '#b86a2e', (p) => { p.arc(0, 0, 40, 0, 7); });
    shape(ctx, '#e0954d', (p) => { p.arc(0, 0, 29, 0, 7); });
    ctx.beginPath(); ctx.moveTo(-28, -8); ctx.lineTo(28, -8); ctx.moveTo(-28, 8); ctx.lineTo(28, 8); ctx.stroke();
  } else {   // turbo: ileri oklar
    shape(ctx, '#1fa8ff', (p) => { p.roundRect(-46, -50, 92, 100, 14); });
    ctx.lineWidth = 12;
    for (let i = 0; i < 3; i++) {
      const top = 30 - i * 30;
      ctx.strokeStyle = Math.floor(time * 8) % 3 === i ? '#fff' : '#ffe14d';
      ctx.beginPath(); ctx.moveTo(-26, top + 8); ctx.lineTo(0, top - 12); ctx.lineTo(26, top + 8); ctx.stroke();
    }
  }
  ctx.restore();
}

/** Arkadaşın ekranda değilse yolun kenarında resmi ve yönü görünür. */
function drawFriendSign() {
  const friend = friendCar(), u = lane(), y = roadY(friend.pos);
  if (racer.done && !friend.done) drawText('🏁 Bitirdin! Arkadaşın geliyor...', W / 2, H * 0.3, Math.min(u * 0.5, W * 0.055), '#ffd21f');
  if (y > -u && y < H + u) return;
  const ahead = y < 0, size = Math.min(54, u), sy = ahead ? 70 + size : H - size * 0.9;
  shape(ctx, 'rgba(255,255,255,.9)', (p) => { p.arc(roadX(friend.x), sy, size * 0.62, 0, 7); });
  drawHero(ctx, friend.hero, roadX(friend.x), sy, size * 0.85, time);
  drawEmoji(ahead ? '🔼' : '🔽', roadX(friend.x) + size * 0.8, sy, size * 0.45);
}

function drawRace() {
  const u = lane();
  track.forEach(drawThing);
  for (const car of racers) {
    const x = roadX(car.x), y = roadY(car.pos), mine = car === racer;
    if (y < -u * 2 || y > H + u * 2) continue;
    if (mine && car.shield > 0) {
      ctx.strokeStyle = '#ff6f91';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(x, y, u * 0.75, u * 1.05, 0, 0, 7); ctx.stroke();
    }
    drawCar(ctx, car.car, x, y, u, car.spin > 0 ? (car.spin / 0.9) * Math.PI * 2 : car.side * 0.05, car.turbo > 0, time);
    if (car.hero) {
      drawHero(ctx, car.hero, x, y + u * 0.05, u * 0.8, time, car.spin > 0 ? 'ouch' : 'happy');
      const top = y - u * (1.05 + Math.sin(time * 5) * 0.05);
      shape(ctx, '#ffd21f', (p) => { p.moveTo(x - u * 0.16, top - u * 0.2); p.lineTo(x + u * 0.16, top - u * 0.2); p.lineTo(x, top); p.closePath(); });
    } else if (mine) drawHero(ctx, currentHero(), x, y + u * 0.05, u * 0.8, time, heroMood(car.spin > 0));
    else drawVillain(ctx, car.look, x, y + u * 0.05, u * 0.72, time + car.n);
  }
  if (twist() === 'karanlik') {
    // Farların aydınlattığı yer
    const x = roadX(racer.x), y = H * 0.76 - u * 2.6;
    const light = ctx.createRadialGradient(x, y, u * 2.2, x, y, u * 5);
    light.addColorStop(0, 'rgba(12,8,45,0)');
    light.addColorStop(1, 'rgba(12,8,45,.8)');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, W, H);
  }
  if (twist() === 'yagmur') {
    ctx.strokeStyle = 'rgba(210,235,255,.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 60; i++) { const x = (i * 137.5) % W, y = ((i * 71.3 + time * 900) % (H + 40)) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 18); }
    ctx.stroke();
  }
  if (net) drawFriendSign();
  if (countdown > 0) {
    drawText(raceGoal(), W / 2, H * 0.24, Math.min(u * 0.7, W * 0.09), '#ffd21f');
    drawText(Math.ceil(countdown), W / 2, H * 0.56, u * 1.6, '#fff');
  }
}
