// ---------- SAHA MODU: yukarıdan bakılan futbol ----------
// Kahramanlar yuvarlakların içindedir. Parmakla (joystick) her yöne gidilir, ŞUT düğmesiyle topa vurulur.
// Klavye: ok tuşları veya WASD ile yürü, boşluk veya X ile şut. Mavi takım (biz) sağdaki kaleye atar.
// Uzunluklar saha birimidir; saha ekrana sığdırılır, dikey ekranda döndürülür (bizim kale altta kalır).
const SAHA = {
  w: 1000, h: 560,       // çizgiler arası saha
  goalWidth: 190,        // kale ağzı
  goalDepth: 52,         // kale ağının derinliği
  margin: 70,            // oyuncular çizginin bu kadar dışına çıkabilir
  player: 30,            // oyuncu yarıçapı
  ball: 15,              // top yarıçapı
  speed: 270,            // oyuncunun en yüksek hızı (saniyede birim)
  grip: 7,               // oyuncu ne kadar çabuk hızlanıp durur (buzlu sahada az)
  kick: 640,             // şutun topa kattığı hız
  reach: 12,             // topa bu kadar uzaktan da vurulabilir
  ballSlow: 0.55,        // top her saniye hızının bu kadarını korur
  goals: 3,              // bölümü kazanmak için gol
  team: [1, 2, 2, 3],    // bölümlere göre takımdaki oyuncu sayısı (sonrası hep 3)
  // Zorluğa göre (Kolay, Normal, Zor, Efsane) bilgisayar oyuncuları:
  botSpeed: [0.6, 0.74, 0.88, 0.97],   // hız (oyuncunun hızına oranı); her bölüm biraz artar
  botAim: [0.3, 0.18, 0.1, 0.05],     // şutta sapma (radyan)
  botWait: [1.1, 0.75, 0.5, 0.35],     // iki şut arası bekleme (saniye)
};
const SAHA_COLORS = [{ fill: '#3d8bff', dark: '#1d5fd6' }, { fill: '#ff4d5e', dark: '#c4243a' }];

let pitch = null;   // { players, ball, posts, score: [biz, rakip], pause, scoredBy }
const sahaKeys = { up: false, down: false, left: false, right: false, kick: false };
let stick = null, kickPress = 0, kickHeld = false;

const sahaTeam = () => SAHA.team[Math.min(level, SAHA.team.length) - 1];
const sahaTilt = () => H > W;   // dikey ekranda saha döner

/** Saha birimini ekrana çeviren ölçek ve konum. */
function sahaView() {
  const tilt = sahaTilt(), top = 64;
  const fw = SAHA.w + (SAHA.goalDepth + 30) * 2, fh = SAHA.h + 60;
  const k = tilt ? Math.min((W - 16) / fh, (H - top - 16) / fw) : Math.min((W - 16) / fw, (H - top - 10) / fh);
  return { tilt, k, x: W / 2, y: top + (H - top) / 2 };
}
function toScreen(x, y) {
  const v = sahaView(), dx = (x - SAHA.w / 2) * v.k, dy = (y - SAHA.h / 2) * v.k;
  return v.tilt ? { x: v.x + dy, y: v.y - dx } : { x: v.x + dx, y: v.y + dy };
}
/** Ekrandaki bir yön (sağ, aşağı) sahada hangi yöne gider. */
const screenToField = (sx, sy) => (sahaTilt() ? { x: -sy, y: sx } : { x: sx, y: sy });

function startSaha() {
  const n = sahaTeam();
  const open = HEROES.filter((hero, i) => i !== save.hero && !heroLocked(i));
  const others = HEROES.filter((hero, i) => i !== save.hero);
  const pickFrom = (list) => list.splice(Math.floor(Math.random() * list.length), 1)[0] ?? HEROES[0];
  const players = [];
  for (let side = 0; side < 2; side++) {
    for (let i = 0; i < n; i++) {
      const me = side === 0 && i === 0;
      players.push({ side, me, x: 0, y: 0, vx: 0, vy: 0, r: SAHA.player, inv: 0.5, wait: 0, kicking: 0,
        hero: me ? currentHero() : pickFrom(side === 0 && open.length ? open : others) });
    }
  }
  const big = twist() === 'devtop' ? 1.6 : 1;
  const g = SAHA.goalWidth / 2, mid = SAHA.h / 2;
  pitch = {
    players,
    ball: { x: 0, y: 0, vx: 0, vy: 0, r: SAHA.ball * big, inv: big > 1 ? 0.7 : 1 },
    posts: [[0, mid - g], [0, mid + g], [SAHA.w, mid - g], [SAHA.w, mid + g]].map(([x, y]) => ({ x, y, r: 8, inv: 0, vx: 0, vy: 0 })),
    score: [0, 0],
    pause: 0,
    scoredBy: -1,
  };
  stick = null;
  kickPress = 0;
  sahaKickoff(1);
  if (level === 1) sparks.push({ x: W / 2, y: H * 0.42, vx: 0, vy: -8, life: 3.5, text: 'Parmağınla sür, ŞUT ile vur!' });
}

/** Oyuncular kendi yarı sahalarına dizilir, top ortaya konur. */
function sahaKickoff(side) {
  const { players, ball } = pitch;
  Object.assign(ball, { x: SAHA.w / 2, y: SAHA.h / 2, vx: 0, vy: 0 });
  for (let s = 0; s < 2; s++) {
    const team = players.filter((p) => p.side === s);
    const spots = [[0.36, 0.5], [0.2, 0.25], [0.2, 0.75]];
    team.forEach((p, i) => {
      const [fx, fy] = spots[i];
      // Başlama vuruşunu yapan takımın ilk oyuncusu topa yakın durur.
      const x = s === side && i === 0 ? 0.43 : fx;
      Object.assign(p, { x: s === 0 ? SAHA.w * x : SAHA.w * (1 - x), y: SAHA.h * fy, vx: 0, vy: 0, wait: 0.3 });
    });
  }
  pitch.pause = 0.9;
  pitch.scoredBy = -1;
}

function updateSaha(dt) {
  const p = pitch;
  kickPress = Math.max(0, kickPress - dt);
  if (p.pause > 0) {
    p.pause -= dt;
    if (p.scoredBy >= 0) moveDiscs(dt);   // gol sonrası top ağda yavaşlar
    if (p.pause <= 0 && p.scoredBy >= 0) {
      if (p.score[0] >= SAHA.goals) return winLevel();
      if (p.score[1] >= SAHA.goals) return loseLevel();
      sahaKickoff(p.scoredBy === 0 ? 1 : 0);
    }
    return;
  }
  const steps = Math.ceil(dt / (1 / 120)), step = dt / steps;
  for (let i = 0; i < steps && p.pause <= 0; i++) {
    for (const player of p.players) steerPlayer(player, step);
    moveDiscs(step);
    sahaGoal();
  }
}

/** Oyuncunun istediği hız: biz için parmak veya klavye, diğerleri için bilgisayar. */
function steerPlayer(player, dt) {
  player.wait = Math.max(0, player.wait - dt);
  player.kicking = Math.max(0, player.kicking - dt);
  let want = { x: 0, y: 0 }, top = SAHA.speed;
  if (player.me) {
    let sx = (sahaKeys.right ? 1 : 0) - (sahaKeys.left ? 1 : 0), sy = (sahaKeys.down ? 1 : 0) - (sahaKeys.up ? 1 : 0);
    if (stick) {
      const dx = stick.x - stick.x0, dy = stick.y - stick.y0, len = Math.hypot(dx, dy), full = stickSize();
      if (len > full * 0.15) { sx = dx / Math.max(len, full); sy = dy / Math.max(len, full); }
    }
    const len = Math.hypot(sx, sy);
    if (len > 1) { sx /= len; sy /= len; }
    want = screenToField(sx, sy);
    if (kickHeld || kickPress > 0 || sahaKeys.kick) {
      player.kicking = 0.05;
      if (tryKick(player, null)) kickPress = 0;
    }
  } else {
    top = botTop();
    want = botThink(player);
  }
  const grip = SAHA.grip * (twist() === 'buz' ? 0.22 : 1) * dt;
  player.vx += (want.x * top - player.vx) * Math.min(1, grip);
  player.vy += (want.y * top - player.vy) * Math.min(1, grip);
}

/** Top yakınsa vurur. aim: bilgisayarın şut sapması. Vurduysa true. */
function tryKick(player, aim) {
  const { ball } = pitch;
  const dx = ball.x - player.x, dy = ball.y - player.y, d = Math.hypot(dx, dy);
  if (player.wait > 0 || d > player.r + ball.r + SAHA.reach) return false;
  let a = Math.atan2(dy, dx);
  if (aim) a += (Math.random() - 0.5) * 2 * aim;
  const power = SAHA.kick * (player.me ? 1 : 0.92);
  ball.vx += Math.cos(a) * power;
  ball.vy += Math.sin(a) * power;
  player.wait = player.me ? 0.3 : SAHA.botWait[save.difficulty];
  player.kicking = 0.15;
  SOUNDS.jump();
  return true;
}

// ---------- BİLGİSAYAR OYUNCULARI ----------
/** Takımda topa en yakın olan saldırır; diğerleri savunur veya kaleyi bekler. Arkadaş oyuncu bize pas için açılır. */
function botThink(bot) {
  const { ball, players } = pitch;
  const attack = bot.side === 0 ? 1 : -1;   // hangi yöne atıyor
  const goalX = bot.side === 0 ? SAHA.w : 0, homeX = bot.side === 0 ? 0 : SAHA.w;
  const team = players.filter((p) => p.side === bot.side);
  const near = [...team].sort((a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y));
  const rank = near.filter((p) => !p.me).indexOf(bot);
  const meFirst = near[0].me;
  const danger = Math.abs(ball.x - homeX) < 260;

  if ((rank === 0 && !meFirst) || (danger && rank === 0)) return botChase(bot, goalX);
  if (rank === 0 && meFirst) {   // pas için ileride açılır
    const side = bot.y < SAHA.h / 2 ? -1 : 1;
    return goTo(bot, clampX(ball.x + attack * 220), SAHA.h / 2 + side * 170);
  }
  if (team.length === 3 && rank === team.filter((p) => !p.me).length - 1 && rank > 0) {   // kaleci
    const g = SAHA.goalWidth / 2;
    return goTo(bot, homeX + attack * 45, Math.max(SAHA.h / 2 - g, Math.min(SAHA.h / 2 + g, ball.y)));
  }
  // Savunma: top ile kendi kalesi arasında durur.
  return goTo(bot, homeX + (ball.x - homeX) * 0.4, SAHA.h / 2 + (ball.y - SAHA.h / 2) * 0.6);
}

const botTop = () => SAHA.speed * Math.min(1.05, SAHA.botSpeed[save.difficulty] + (level - 1) * 0.015);
const clampX = (x) => Math.max(40, Math.min(SAHA.w - 40, x));

/** Topun arkasına geçer ve kaleye doğru sürer; top kaleye gidecekse şut çeker. */
function botChase(bot, goalX) {
  const { ball } = pitch, mid = SAHA.h / 2;
  // Kalenin yanındaysa önce topu ortaya çeker (dar açıdan gol olmaz).
  const wide = Math.abs(goalX - ball.x) < 170 && Math.abs(ball.y - mid) > SAHA.goalWidth / 2;
  const aimX = wide ? goalX + (goalX ? -150 : 150) : goalX;
  let gx = aimX - ball.x, gy = mid - ball.y;
  const gl = Math.hypot(gx, gy) || 1;
  gx /= gl; gy /= gl;
  const bx = bot.x - ball.x, by = bot.y - ball.y, bl = Math.hypot(bx, by) || 1;
  const reach = bot.r + ball.r, behind = (bx * gx + by * gy) / bl;   // -1: topun tam arkasında
  if (behind > -0.3) {   // topun kale tarafında: yandan dolanır
    const side = bx * -gy + by * gx > 0 ? 1 : -1;
    return goTo(bot, ball.x - gx * reach + -gy * side * (reach + 35), ball.y - gy * reach + gx * side * (reach + 35));
  }
  if (onTarget(ball, -bx / bl, -by / bl, goalX)) tryKick(bot, SAHA.botAim[save.difficulty]);
  if (behind > -0.93) return goTo(bot, ball.x - gx * (reach + 8), ball.y - gy * (reach + 8));   // tam arkasına geçer
  // Topu sürer: topun hızından biraz hızlı gider ki top yana kaçmasın.
  const along = ball.vx * gx + ball.vy * gy, move = goTo(bot, ball.x + gx * 10, ball.y + gy * 10, true);
  const pace = Math.min(1, Math.max(0.35, (along + 150) / botTop()));
  return { x: move.x * pace, y: move.y * pace };
}

/** Topa bu yönden vurulursa kaleye gider mi? */
function onTarget(ball, kx, ky, goalX) {
  const far = goalX - ball.x;
  if (kx * far <= 0 || Math.abs(far) > 650) return false;
  return Math.abs(ball.y + (far * ky) / kx - SAHA.h / 2) < (SAHA.goalWidth / 2) * 0.8;
}

/** Bir noktaya gitmek için yön; yaklaştıkça yavaşlar. */
function goTo(bot, x, y, rush = false) {
  const dx = x - bot.x, dy = y - bot.y, d = Math.hypot(dx, dy);
  if (d < 4) return { x: 0, y: 0 };
  const speed = rush ? 1 : Math.min(1, d / 100);
  return { x: (dx / d) * speed, y: (dy / d) * speed };
}

// ---------- FİZİK ----------
function moveDiscs(dt) {
  const { players, ball, posts } = pitch;
  const slow = Math.pow(SAHA.ballSlow, dt);
  ball.vx *= slow; ball.vy *= slow;
  if (twist() === 'ruzgar') ball.vy += Math.sin(time * 0.7) * 60 * dt;
  const fast = Math.hypot(ball.vx, ball.vy);
  if (fast > 1100) { ball.vx *= 1100 / fast; ball.vy *= 1100 / fast; }
  for (const thing of [...players, ball]) { thing.x += thing.vx * dt; thing.y += thing.vy * dt; }

  const all = [...players, ball];
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) bounce(all[i], all[j], all[j] === ball ? 0.5 : 0.3);
    for (const post of posts) bounce(all[i], post, 0.5);
  }
  const m = SAHA.margin;
  for (const p of players) {
    p.x = Math.max(-m, Math.min(SAHA.w + m, p.x));
    p.y = Math.max(-m, Math.min(SAHA.h + m, p.y));
  }
  keepBallIn(ball);
}

/** İki yuvarlak çarpışır: iç içe girmez ve birbirini iter. */
function bounce(a, b, spring) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), gap = a.r + b.r - d;
  if (gap <= 0 || d === 0) return;
  const nx = dx / d, ny = dy / d, inv = a.inv + b.inv;
  if (!inv) return;
  a.x -= nx * gap * (a.inv / inv); a.y -= ny * gap * (a.inv / inv);
  b.x += nx * gap * (b.inv / inv); b.y += ny * gap * (b.inv / inv);
  const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (closing >= 0) return;
  const j = (-(1 + spring) * closing) / inv;
  a.vx -= nx * j * a.inv; a.vy -= ny * j * a.inv;
  b.vx += nx * j * b.inv; b.vy += ny * j * b.inv;
}

/** Top çizgilerden seker; yalnızca kale ağzından içeri girebilir. */
function keepBallIn(ball) {
  const { w, h, goalWidth, goalDepth } = SAHA, r = ball.r, g = goalWidth / 2, mid = h / 2;
  const inMouth = Math.abs(ball.y - mid) < g;
  if (ball.x < 0 || ball.x > w) {   // kalenin içinde: ağ duvarları
    const back = ball.x < 0 ? -goalDepth + r : w + goalDepth - r;
    if (ball.x < 0 ? ball.x < back : ball.x > back) { ball.x = back; ball.vx *= -0.3; }
    if (ball.y < mid - g + r) { ball.y = mid - g + r; ball.vy = Math.abs(ball.vy) * 0.3; }
    if (ball.y > mid + g - r) { ball.y = mid + g - r; ball.vy = -Math.abs(ball.vy) * 0.3; }
    return;
  }
  if (ball.y < r) { ball.y = r; ball.vy = Math.abs(ball.vy) * 0.75; }
  if (ball.y > h - r) { ball.y = h - r; ball.vy = -Math.abs(ball.vy) * 0.75; }
  if (!inMouth && ball.x < r) { ball.x = r; ball.vx = Math.abs(ball.vx) * 0.75; }
  if (!inMouth && ball.x > w - r) { ball.x = w - r; ball.vx = -Math.abs(ball.vx) * 0.75; }
}

function sahaGoal() {
  const { ball, score } = pitch;
  const side = ball.x > SAHA.w + ball.r ? 0 : ball.x < -ball.r ? 1 : -1;   // 0: biz attık
  if (side < 0) return;
  score[side]++;
  pitch.scoredBy = side;
  pitch.pause = 1.6;
  const at = toScreen(side === 0 ? SAHA.w : 0, SAHA.h / 2);
  if (side === 0) {
    for (let i = 0; i < 4; i++) burst(W / 2 + (i - 1.5) * 60, H * 0.4, PARTY[i], i ? '' : 'GOOOL!');
    burst(at.x, at.y, '#ffd21f');
    SOUNDS.win();
    cheer(null, 1.6);
  } else {
    burst(W / 2, H * 0.4, '#ff4d5e', 'Rakip attı!');
    SOUNDS.hit();
  }
  updateHud();
}

// ---------- ÇİZİM ----------
function drawSaha() {
  const v = sahaView(), { w, h, goalWidth, goalDepth } = SAHA, g = goalWidth / 2, mid = h / 2;
  ctx.fillStyle = '#3f8a3a';
  ctx.fillRect(-W, -H, W * 3, H * 3);
  ctx.save();
  ctx.translate(v.x, v.y);
  if (v.tilt) ctx.rotate(-Math.PI / 2);
  ctx.scale(v.k, v.k);
  ctx.translate(-w / 2, -h / 2);
  // Çim şeritleri
  const m = SAHA.margin;
  ctx.fillStyle = '#5cb04c';
  ctx.fillRect(-m, -m, w + m * 2, h + m * 2);
  ctx.fillStyle = '#66bb55';
  for (let i = 0; i < 10; i += 2) ctx.fillRect((w / 10) * i, 0, w / 10, h);
  // Çizgiler
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, w, h);
  ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke();
  ctx.beginPath(); ctx.arc(w / 2, mid, 85, 0, Math.PI * 2); ctx.stroke();
  for (const x of [0, w]) {
    const out = x ? 1 : -1;
    ctx.strokeRect(x ? w - 130 : 0, mid - 170, 130, 340);   // ceza sahası
    // Kale ağı
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.fillRect(x ? w : -goalDepth, mid - g, goalDepth, g * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5;
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x, mid - g + (g * 2 * i) / 6); ctx.lineTo(x + out * goalDepth, mid - g + (g * 2 * i) / 6); ctx.stroke(); }
    ctx.strokeStyle = SAHA_COLORS[x ? 1 : 0].dark; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x, mid - g); ctx.lineTo(x + out * goalDepth, mid - g); ctx.lineTo(x + out * goalDepth, mid + g); ctx.lineTo(x, mid + g); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 4;
  }
  for (const post of pitch.posts) {
    ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(post.x, post.y, post.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();

  // Oyuncular ve top ekranda dik durur (saha dönse bile).
  const k = v.k;
  for (const p of pitch.players) drawDisc(p, k);
  const b = toScreen(pitch.ball.x, pitch.ball.y), br = pitch.ball.r * k;
  ctx.fillStyle = 'rgba(0,0,0,.2)';
  ctx.beginPath(); ctx.arc(b.x + br * 0.25, b.y + br * 0.3, br, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, br * 0.18);
  ctx.beginPath(); ctx.arc(b.x, b.y, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(b.x, b.y, br * 0.38, 0, Math.PI * 2); ctx.fill();

  drawStick();
  if (pitch.pause > 0 && pitch.scoredBy < 0) drawText(`${pitch.score[0]} - ${pitch.score[1]}`, W / 2, H * 0.3, Math.min(W, H) * 0.12, '#ffd21f');
}

/** Takım renginde yuvarlak; içinde kahraman. Şut çekerken kenarı beyaz olur, bizim oyuncunun altında sarı halka var. */
function drawDisc(p, k) {
  const s = toScreen(p.x, p.y), r = p.r * k, color = SAHA_COLORS[p.side];
  ctx.fillStyle = 'rgba(0,0,0,.2)';
  ctx.beginPath(); ctx.arc(s.x + r * 0.12, s.y + r * 0.16, r, 0, Math.PI * 2); ctx.fill();
  if (p.me) {
    ctx.strokeStyle = '#ffd21f'; ctx.lineWidth = Math.max(3, r * 0.16);
    ctx.beginPath(); ctx.arc(s.x, s.y, r * 1.3, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.save();
  ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
  ctx.fillStyle = color.fill; ctx.fill();
  ctx.clip();
  const happy = pitch.scoredBy === p.side && pitch.pause > 0;
  drawHero(ctx, p.hero, s.x, s.y + r * 0.12, r * 1.9, time + p.x * 0.01, happy ? 'cheer' : 'happy');
  ctx.restore();
  ctx.strokeStyle = p.kicking > 0 ? '#fff' : INK; ctx.lineWidth = Math.max(3, r * 0.14);
  ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, Math.PI * 2); ctx.stroke();
}

const stickSize = () => Math.max(50, Math.min(W, H) * 0.12);
function drawStick() {
  if (!stick) return;
  const full = stickSize(), dx = stick.x - stick.x0, dy = stick.y - stick.y0, len = Math.hypot(dx, dy), c = len > full ? full / len : 1;
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(stick.x0, stick.y0, full, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = '#ffd21f'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(stick.x0 + dx * c, stick.y0 + dy * c, full * 0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.globalAlpha = 1;
}

function sahaHud() {
  const [a, b] = pitch.score;
  $('hearts').textContent = '⚽'.repeat(a);
  $('bar').style.width = `${(a / SAHA.goals) * 100}%`;
  $('count').textContent = `🔵 ${a} - ${b} 🔴`;
}

// ---------- KONTROLLER ----------
// İlk parmak joystick olur (dokunduğu yer merkezdir); ikinci parmakla ekrana dokunmak da şut çeker.
function setupSaha() {
  const playing = () => state === 'play' && mode === 'saha';
  const at = (event) => ({ x: (event.clientX - view.x) / view.scale, y: (event.clientY - view.y) / view.scale });
  canvas.addEventListener('pointerdown', (event) => {
    if (!playing()) return;
    const p = at(event);
    if (!stick) stick = { id: event.pointerId, x0: p.x, y0: p.y, ...p };
    else kickPress = 0.25;
  });
  canvas.addEventListener('pointermove', (event) => {
    if (stick && event.pointerId === stick.id) Object.assign(stick, at(event));
  });
  for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, (event) => {
    if (stick && event.pointerId === stick.id) stick = null;
  });
  const kick = $('kick');
  kick.addEventListener('pointerdown', (event) => { event.preventDefault(); kickHeld = true; kickPress = 0.25; });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) kick.addEventListener(type, () => { kickHeld = false; });
  kick.addEventListener('contextmenu', (event) => event.preventDefault());
  const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'kick', KeyX: 'kick', KeyK: 'kick' };
  window.addEventListener('keydown', (event) => {
    const key = KEYS[event.code];
    if (!key) return;
    if (key === 'kick' && !sahaKeys.kick && playing()) kickPress = 0.25;
    sahaKeys[key] = true;
  });
  window.addEventListener('keyup', (event) => { if (KEYS[event.code]) sahaKeys[KEYS[event.code]] = false; });
  window.addEventListener('blur', () => { for (const key in sahaKeys) sahaKeys[key] = false; stick = null; kickHeld = false; });
}
