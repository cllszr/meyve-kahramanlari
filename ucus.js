// ---------- UÇ MODU: pervane şapkalı kahraman gökyüzüne yükselir, sağa sola kayarak engellerden kaçar ----------
// Uzunluklar kahraman boyu (heroSize) cinsindendir. Hedef yüksekliğe varınca bölüm biter. Canlar Topla modundaki gibidir.
const FLY = {
  seconds: 40,       // bir bölüm yaklaşık kaç saniye sürer
  speed: 2.2,        // saniyede kaç kahraman boyu yükselir (1. bölüm)
  speedStep: 0.15,   // her bölümde hızlanma
  maxSpeed: 4.2,
  gap: 1.6,          // iki sıra arası (kahraman boyu); bölüm ve zorlukla daralır
  minGap: 0.9,
};
// Gökyüzü engelleri. size: yarıçap (kahraman boyu), from: ilk çıktığı bölüm. Çizimleri aşağıda SKY_DRAW içinde.
const SKY_THINGS = {
  kus: { from: 1, size: 0.34 },     // sağa sola uçar, kenara gelince döner
  bulut: { from: 1, size: 0.5 },    // fırtına bulutu: yerinde durur
  diken: { from: 2, size: 0.3 },    // dikenli top: sallanarak gelir
  duvar: { from: 2, size: 0.5 },    // iki bulut arasında dar bir geçit
  ucak: { from: 3, size: 0.3 },     // kâğıt uçak: çapraz ve hızlı gelir
};

let flown = 0, flyGoal = 0, nextRow = 0, flyTilt = 0;
const flySpeed = () => difficulty().speed * slowdown() * Math.min(FLY.maxSpeed, FLY.speed + (level - 1) * FLY.speedStep);
const flyY = () => H * 0.7;
const meters = (units) => Math.round(units * 2);

function startFly() {
  flown = 0;
  flyGoal = (FLY.speed + Math.min(FLY.maxSpeed - FLY.speed, (level - 1) * FLY.speedStep)) * FLY.seconds;
  nextRow = 2.5;
  flyTilt = 0;
  if (level === 1) sparks.push({ x: W / 2, y: H * 0.45, vx: 0, vy: -10, life: 3, text: '⬅ ➡ Kaydır, engellerden kaç!' });
}

/** Yukarıda yeni bir sıra belirir: bir engel, meyveler veya süper güç. */
function addSkyRow() {
  const s = heroSize, top = -s;
  const roll = Math.random();
  const powerChance = has('bolt') ? 0.1 : 0.05;
  const thingChance = Math.min(difficulty().most + 0.3, (0.36 + threat() * 0.035) * difficulty().villains / 1.2);
  const kinds = Object.keys(SKY_THINGS).filter((kind) => SKY_THINGS[kind].from <= threat());
  const big = twist() === 'dev' ? 1.5 : 1;
  const add = (more) => items.push({ y: top, spin: Math.random() * 6, ...more });
  if (roll < powerChance && superLeft <= 0) return add({ kind: 'power', x: s + Math.random() * (W - s * 2), size: s * 0.55 });
  if (roll < powerChance + thingChance) {
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    const size = SKY_THINGS[kind].size * s * big;
    if (kind === 'duvar') {
      // Geçit kahramanın rahatça sığacağı kadar geniştir.
      const gap = s * 2.3, middle = gap / 2 + size + Math.random() * Math.max(1, W - gap - size * 2);
      for (let x = middle - gap / 2 - size; x > -size; x -= size * 1.6) add({ kind: 'villain', sky: 'bulut', x, size });
      for (let x = middle + gap / 2 + size; x < W + size; x += size * 1.6) add({ kind: 'villain', sky: 'bulut', x, size });
      return;
    }
    const x = size + Math.random() * (W - size * 2);
    const side = Math.random() < 0.5 ? -1 : 1;
    if (kind === 'kus') return add({ kind: 'villain', sky: kind, x, size, vx: side * W * 0.22 });
    if (kind === 'ucak') return add({ kind: 'villain', sky: kind, x: side < 0 ? W * 0.9 : W * 0.1, size, vx: -side * W * 0.28, vy: s * 1.2 });
    return add({ kind: 'villain', sky: kind, x, size, home: x });
  }
  // Meyveler kısa bir eğri çizer; altın yıldız bölümünde bazıları 3 puandır.
  const x = s + Math.random() * (W - s * 2), lean = (Math.random() - 0.5) * s * 1.4;
  for (let n = 0; n < 3; n++) {
    const fruit = { kind: 'fruit', look: FRUITS[Math.floor(Math.random() * FRUITS.length)], x: Math.max(s * 0.5, Math.min(W - s * 0.5, x + lean * (n - 1))), size: s * 0.5 };
    if (twist() === 'altin' && Math.random() < 0.2) Object.assign(fruit, GOLD);
    add({ ...fruit, y: top - n * s * 0.75 });
  }
}

function updateFly(dt) {
  const s = heroSize, speed = flySpeed();
  if (keys.left) targetX -= W * 0.9 * dt;
  if (keys.right) targetX += W * 0.9 * dt;
  targetX = Math.max(s * 0.45, Math.min(W - s * 0.45, targetX));
  const before = heroX;
  heroX += (targetX - heroX) * Math.min(1, dt * 12);
  flyTilt += (Math.max(-0.35, Math.min(0.35, (heroX - before) / dt / W * 0.25)) - flyTilt) * Math.min(1, dt * 8);

  flown += speed * dt;
  const gap = Math.max(FLY.minGap, FLY.gap - level * 0.05) / Math.sqrt(difficulty().crowd) / (twist() === 'firtina' ? 1.3 : 1);
  while (flown >= nextRow) {
    addSkyRow();
    nextRow += gap;
  }

  const fall = speed * s, hy = flyY();
  for (const item of items) {
    item.y += (fall + (item.vy ?? 0)) * dt;
    if (item.vx) {
      item.x += item.vx * dt;
      if (item.sky === 'kus' && (item.x < item.size || item.x > W - item.size)) item.vx = -item.vx;
    }
    if (item.sky === 'diken') item.x = item.home + Math.sin(time * 2.2 + item.spin) * s * 0.9;
    if (twist() === 'ruzgar') item.x += Math.sin(time * 0.9) * W * 0.12 * dt;
    if (superLeft > 0 && item.kind === 'fruit' && item.y > 0) item.x += (heroX - item.x) * Math.min(1, dt * 5);   // mıknatıs
    // Kahraman yuvarlak sayılır; engellere biraz affedici, meyvelere cömert.
    const reach = item.kind === 'villain' ? item.size * 0.75 + s * 0.28 : item.size * 0.5 + s * (has('wide') ? 0.6 : 0.42);
    if (Math.hypot(item.x - heroX, item.y - (hy - s * 0.1)) < reach) {
      item.gone = true;
      collect(item);
      if (state !== 'play') return;
    }
  }
  items = items.filter((item) => !item.gone && item.y < H + item.size * 2);
  const shown = meters(flown);
  if (shown !== updateFly.shown) { updateFly.shown = shown; updateHud(); }
  if (flown >= flyGoal) winLevel();
}

// ---------- ÇİZİM ----------
/** Pervane şapka: kahramanın başının üstüne konur. y şapkanın altıdır. */
function drawPropellerHat(c, x, y, size, t) {
  c.save();
  c.translate(x, y);
  c.scale(size / 100, size / 100);
  const dome = (p) => { p.moveTo(-25, 4); p.quadraticCurveTo(-25, -24, 0, -24); p.quadraticCurveTo(25, -24, 25, 4); p.closePath(); };
  shape(c, '#ff4d5e', dome);
  c.save(); c.beginPath(); dome(c); c.clip();
  for (const [color, x0] of [['#ffd21f', -12], ['#3d8bff', 4]]) { c.fillStyle = color; c.fillRect(x0, -30, 9, 40); }
  c.restore();
  shape(c, '#3d8bff', (p) => { p.roundRect(-31, 0, 62, 9, 4); });
  shape(c, INK, (p) => { p.rect(-2.5, -36, 5, 13); });
  const spin = Math.cos(t * 32);   // pervane hızla döner
  for (const side of [-1, 1]) shape(c, side < 0 ? '#ffd21f' : '#35c6b4', (p) => { p.ellipse(side * 17 * spin, -37, Math.abs(spin) * 17 + 2, 5, 0, 0, 7); });
  shape(c, '#ff4d5e', (p) => { p.arc(0, -37, 5, 0, 7); });
  c.restore();
}

const SKY_DRAW = {
  kus(c, t, item) {
    c.scale(item.vx < 0 ? -1 : 1, 1);
    const flap = Math.sin(t * 14) * 18;
    for (const side of [-1, 1]) shape(c, '#5b7bd6', (p) => { p.moveTo(-6, 0); p.quadraticCurveTo(side * 4 - 10, -26 - flap * side * 0.2, -30, -14 - flap); p.quadraticCurveTo(-16, -4, -6, 4); });
    shape(c, '#7fa4ff', (p) => { p.ellipse(0, 4, 32, 22, 0, 0, 7); });
    shape(c, '#ffb300', (p) => { p.moveTo(28, 0); p.lineTo(46, 6); p.lineTo(28, 12); p.closePath(); });
    drawAngryFace(c, 10);
  },
  bulut(c, t) {
    c.strokeStyle = '#ffd21f';   // altından çakan şimşek
    c.lineWidth = 6;
    if (Math.floor(t * 3) % 3 === 0) { c.beginPath(); c.moveTo(-6, 30); c.lineTo(6, 46); c.lineTo(-4, 50); c.lineTo(8, 68); c.stroke(); }
    for (const [x, y, r] of [[-30, 8, 24], [-8, -12, 30], [22, -4, 26], [34, 14, 20], [0, 16, 28]]) shape(c, '#7c86a8', (p) => { p.arc(x, y, r, 0, 7); });
    c.fillStyle = '#7c86a8'; c.beginPath(); c.ellipse(0, 6, 40, 22, 0, 0, 7); c.fill();
    drawAngryFace(c, 0);
  },
  diken(c, t) {
    c.rotate(t * 2);
    shape(c, '#b65cff', (p) => {
      for (let n = 0; n < 24; n++) { const a = (n * Math.PI) / 12, r = n % 2 ? 26 : 42; p.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      p.closePath();
    });
    c.rotate(-t * 2);
    drawAngryFace(c, 0);
  },
  ucak(c, t, item) {
    c.rotate(Math.atan2(item.vy ?? 0, item.vx ?? 1) * 0.6);
    c.scale(item.vx < 0 ? -1 : 1, 1);
    shape(c, '#fff', (p) => { p.moveTo(44, 0); p.lineTo(-40, -26); p.lineTo(-22, 0); p.lineTo(-40, 26); p.closePath(); });
    shape(c, '#c9d3e6', (p) => { p.moveTo(44, 0); p.lineTo(-22, 0); p.lineTo(-30, 14); p.closePath(); });
    c.strokeStyle = '#ff6fa8'; c.lineWidth = 3; c.beginPath(); c.moveTo(-56, -6); c.lineTo(-70, -6); c.moveTo(-56, 6); c.lineTo(-74, 6); c.stroke();
  },
};

function drawSkyThing(item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  const scale = item.size / (item.sky === 'bulut' ? 50 : 40);
  ctx.scale(scale, scale);
  SKY_DRAW[item.sky](ctx, time + item.spin, item);
  ctx.restore();
}

/** Gökyüzü: yükseldikçe şehir ve çimen aşağıda kalır, bulutlar aşağı kayar, en yukarıda yıldızlar belirir. */
function drawFlySky() {
  const place = world(), s = heroSize, rise = flown * s;
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, place.sky[0]);
  sky.addColorStop(1, place.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  const high = Math.min(1, flown / Math.max(1, flyGoal));
  if (high > 0.5 || place.night) {   // uzaya yaklaştıkça yıldızlar
    ctx.fillStyle = `rgba(255,255,255,${place.night ? 0.9 : (high - 0.5) * 1.6})`;
    for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc((i * 137.5) % W, ((i * 71.3 + rise * 0.05) % H), 1.5 + (i % 3) * 0.5, 0, 7); ctx.fill(); }
  }
  ctx.fillStyle = place.sun;
  ctx.beginPath(); ctx.arc(W * 0.82, H * 0.16, s * 0.4, 0, 7); ctx.fill();
  ctx.fillStyle = place.night ? 'rgba(255,255,255,.25)' : 'rgba(255,255,255,.85)';
  for (let i = 0; i < 6; i++) {   // aşağı kayan bulutlar uçma hissi verir
    const y = ((i * H * 0.37 + rise * (0.35 + (i % 3) * 0.15)) % (H + 120)) - 60;
    const x = (i * 0.29 * W + Math.sin(i * 7) * 40) % W;
    ctx.beginPath(); ctx.arc(x, y, 22, 0, 7); ctx.arc(x + 26, y - 10, 28, 0, 7); ctx.arc(x + 56, y, 22, 0, 7); ctx.fill();
  }
  // Başlangıçtaki şehir ve çimen, yükseldikçe ekranın altından çıkar.
  const ground = H - s * 0.35 + rise;
  if (ground - H * 0.4 < H) {
    const wide = Math.max(60, W / 12);
    for (let i = 0; i * wide < W; i++) {
      const h = H * (0.12 + ((i * 37) % 11) / 70);
      ctx.fillStyle = place.city[i % place.city.length];
      ctx.fillRect(i * wide, ground - h, wide - 8, h);
    }
    ctx.fillStyle = place.grass;
    ctx.fillRect(0, ground, W, H);
  }
}

function drawFlyer() {
  const s = heroSize, y = flyY(), hero = currentHero();
  if (superLeft > 0 && (superLeft > 1.5 || Math.floor(time * 8) % 2)) {
    ctx.strokeStyle = '#ffd21f';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(heroX, y - s * 0.2, s * 0.85, 0, 7); ctx.stroke();
  }
  ctx.globalAlpha = safeLeft > 0 && Math.floor(time * 10) % 2 ? 0.4 : 1;
  ctx.save();
  ctx.translate(heroX, y);
  ctx.rotate(flyTilt);
  ctx.strokeStyle = 'rgba(255,255,255,.8)';   // altında rüzgâr çizgileri
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (const x of [-0.25, 0, 0.25]) { const top = s * (0.55 + ((time * 3 + x * 7) % 1) * 0.3); ctx.moveTo(x * s, top); ctx.lineTo(x * s, top + s * 0.18); }
  ctx.stroke();
  drawHero(ctx, hero, 0, 0, s, time, heroMood(safeLeft > 0));
  drawPropellerHat(ctx, 0, -s * (hero.fly ? 0.62 : 0.5), s * 0.9, time);
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawFly() {
  for (const item of items) {
    if (item.sky) drawSkyThing(item);
    else drawItem(item);
  }
  drawFlyer();
  if (twist() === 'karanlik') drawDark();
}
