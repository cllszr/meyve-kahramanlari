// ---------- MAÇ MODU: kahramanın solda, rakip sağda. Üç gol atan kazanır. ----------
// Uzunluklar "boy" cinsindendir: unit() bir oyuncunun ekrandaki boyudur.
const MATCH = { goals: 3, gravity: 9, jump: 5.6, playerSpeed: 7, rivalSpeed: 2.3, rivalStep: 0.3, maxBall: 12, goalHeight: 2.6 };

// İki kişilik maç: kahraman güçleri kapalıdır, iki oyuncu eşittir. Herkes kendi yarı sahasında oynar.
const DUO = {
  shotWait: 7,      // süper şut kaç saniyede dolar
  openHeroes: 4,    // az bölüm geçilmiş olsa bile seçilebilen kahraman sayısı
  players: [{ name: 'Mavi', icon: '🔵', color: '#2f7bff' }, { name: 'Kırmızı', icon: '🔴', color: '#f0263c' }],
};

// Sahada beliren güç balonları. Dokunan oyuncunun gücü hemen çalışır.
const BOXES = { every: 6, life: 9 };   // saniye
const MATCH_POWERS = {
  yildirim: { icon: '⚡', name: 'YILDIRIM', stun: 1.5 },      // rakip çarpılır, kıpırdayamaz
  yavas: { icon: '🐌', name: 'YAVAŞLAT', slow: 4.5 },
  dev: { icon: '🍄', name: 'DEV OL', giant: 6 },
  duvar: { icon: '🧱', name: 'DUVAR', wall: 5 },              // kalenin önüne duvar
  sut: { icon: '🔥', name: 'SÜPER ŞUT' },                     // sıradaki vuruş süper şut olur
};
let boxes = [], boxIn = 0;

// me soldaki, rival sağdaki oyuncudur. duo true ise rival'ı da bir insan oynatır.
let ball, me, rival, duo = false, myGoals = 0, rivalGoals = 0, kickoffIn = 0;
const unit = () => Math.max(46, Math.min(140, W * 0.13, H * 0.24));
const ballSize = () => (twist() === 'devtop' ? 0.42 : 0.28);
const bodyScale = (player) => (player.giant > 0 ? 1.45 : 1);
const pace = (player) => (player.stun > 0 ? 0 : player.slow > 0 ? 0.4 : 1);
const goalWidth = () => unit() * 0.75;
const goalTop = () => groundY() - unit() * MATCH.goalHeight;
const rivalNeeds = () => MATCH.goals + (!duo && has('heart') ? 1 : 0);
const shotWait = () => (duo ? DUO.shotWait : has('bolt') || has('long') ? 5 : 8);
const duoHero = (n) => HEROES[net ? (net.host === (n === 0) ? save.hero : net.heroes[n]) : save.duo[n]] ?? HEROES[n];

// Maçtaki sesler ve parıltılar. Online maçta odayı kuran bunları karşı cihaza da bildirir.
const MATCH_EVENTS = {
  box(x, y, kind) {
    if (Object.hasOwn(MATCH_POWERS, kind)) burst(clampNumber(x, 0, W), clampNumber(y, 0, H), '#ffd21f', MATCH_POWERS[kind].icon);
  },
  power(n, kind) {
    if (!Object.hasOwn(MATCH_POWERS, kind)) return;
    const power = MATCH_POWERS[kind];
    burst((n === 0 ? me : rival).x, groundY() - unit() * 1.6, '#ffd21f', `${power.icon} ${power.name}!`);
    if (power.stun) SOUNDS.hit();
    else SOUNDS.power();
  },
  shot() {
    burst(ball.x, ball.y, '#ffd21f', 'SÜPER ŞUT!');
    SOUNDS.power();
  },
  kick() { SOUNDS.jump(); },
  goal(n) {
    const happy = n === 0 || duo;   // iki kişilikte her gol kutlanır
    for (let i = 0; i < (happy ? 4 : 1); i++) burst(W / 2 + (i - 1.5) * 60, H * 0.35, PARTY[i], i ? '' : happy ? 'GOOOL!' : 'Rakip attı!');
    if (happy) {
      SOUNDS.win();
      cheer(n === 0 ? me : rival, 1.6);   // gol atan kahraman sevinir: adı yazılır, kendi sesiyle bağırır
      const scorer = duo ? duoHero(n) : currentHero();
      sparks.push({ x: W / 2, y: H * 0.46, vx: 0, vy: -18, life: 2, text: `${scorer.name} attı! 🎉` });
      setTimeout(() => heroVoice(scorer), 450);
    } else SOUNDS.hit();
  },
};
function matchEvent(...event) {
  MATCH_EVENTS[event[0]](...event.slice(1));
  if (net?.host && net.events.length < 20) net.events.push(event);
}

function startMatch() {
  myGoals = rivalGoals = 0;
  me = { shotIn: !duo && has('start') ? 0 : shotWait() };
  // Bilgisayarın yönettiği rakip yalnızca Zor ve Efsane'de süper şut atar.
  const wait = difficulty().rivalShot || Infinity;
  rival = { look: VILLAIN_LOOKS[(level - 1) % VILLAIN_LOOKS.length], shotIn: duo ? shotWait() : wait, wait: duo ? undefined : wait };
  boxes = [];
  boxIn = 3;
  kickoff(0);
  if (duo) kickoffIn = 2;   // oyuncular yerlerini görsün
}

/** Top, golü yiyen tarafa doğru düşer. */
function kickoff(side) {
  const u = unit();
  ball = { x: W / 2, y: H * 0.3, vx: side * u * 1.5, vy: 0, spin: 0, still: 0 };
  Object.assign(me, { x: W * 0.25, vx: 0, air: 0, speed: 0 });
  Object.assign(rival, { x: W * 0.75, vx: 0, air: 0, speed: 0 });
  targetX = me.x;
  rival.targetX = rival.x;
  kickoffIn = 0.9;
}

function addBoxes() {
  const kinds = Object.keys(MATCH_POWERS);
  const box = { kind: kinds[Math.floor(Math.random() * kinds.length)], up: 0.6 + Math.random() * 0.9, left: BOXES.life };
  const part = 0.2 + Math.random() * 0.2;
  // İki kişilikte eşit olsun diye iki yarıya da aynı güç gelir.
  if (duo) boxes = [{ ...box, x: W * part }, { ...box, x: W * (1 - part) }];
  else boxes = [...boxes.slice(-1), { ...box, x: W * (0.2 + Math.random() * 0.6) }];
}

function updateBoxes(dt) {
  const u = unit();
  boxIn -= dt;
  if (boxIn <= 0) {
    addBoxes();
    boxIn = BOXES.every * (twist() === 'balon' ? 0.45 : 1);
  }
  for (const box of boxes) {
    box.left -= dt;
    for (const player of [me, rival]) {
      if (box.left <= 0 || (player === rival && !duo && save.difficulty === 0)) continue;   // Kolay'da rakip güç toplamaz
      if (Math.hypot(box.x - player.x, box.up * u - u * 0.5 - player.air) > u * 0.75) continue;
      box.left = 0;
      player.power = box.kind;
      matchEvent('box', box.x, groundY() - box.up * u, box.kind);
    }
  }
  boxes = boxes.filter((box) => box.left > 0);
  for (const player of [me, rival]) usePower(player);   // çarpılmış oyuncununki ayılınca çalışır
}

function usePower(player) {
  if (state !== 'play' || mode !== 'match' || kickoffIn > 0 || !player.power || player.stun > 0) return;
  const power = MATCH_POWERS[player.power], foe = player === me ? rival : me;
  if (power.stun) { foe.stun = power.stun; foe.bolt = 0.4; }
  if (power.slow) foe.slow = power.slow;
  if (power.giant) player.giant = power.giant;
  if (power.wall) player.wall = power.wall;
  if (player.power === 'sut') player.shotIn = 0;
  matchEvent('power', player === me ? 0 : 1, player.power);
  player.power = null;
}

function hop(player) {
  if (player.air > 0 || player.stun > 0) return false;
  player.speed = MATCH.jump * unit();
  player.air = 0.01;
  return true;
}

function movePlayer(player, goalX, speed, dt) {
  const edge = goalWidth() * 0.7;
  const wanted = Math.max(edge, Math.min(W - edge, goalX));
  speed *= pace(player);
  let step = Math.max(-speed * dt, Math.min(speed * dt, wanted - player.x));
  if (twist() === 'buz') {   // buzda hemen durulmaz
    player.slide = (player.slide ?? 0) + (step / dt - (player.slide ?? 0)) * Math.min(1, dt * 5);
    step = Math.max(edge - player.x, Math.min(W - edge - player.x, player.slide * dt));
  }
  player.x += step;
  player.vx = step / dt;
  if (player.air > 0) {
    player.air += player.speed * dt;
    player.speed -= MATCH.gravity * 1.5 * (twist() === 'ay' ? 0.6 : 1) * unit() * dt;
    if (player.air <= 0) player.air = player.speed = 0;
  }
}

/** dir: oyuncunun hücum yönü (sağ 1, sol -1). */
function kickBall(player, dir, radius) {
  const u = unit();
  radius *= bodyScale(player);
  const py = groundY() - u * 0.5 * bodyScale(player) - player.air;
  const dx = ball.x - player.x, dy = ball.y - py;
  const dist = Math.hypot(dx, dy) || 1;
  const reach = radius * u + u * ballSize();
  if (dist >= reach) return;
  const nx = dx / dist, ny = dy / dist;
  ball.x = player.x + nx * reach;
  ball.y = Math.min(groundY() - u * ballSize(), py + ny * reach);
  if (player.shotIn <= 0) {
    player.shotIn = player.wait ?? shotWait();
    ball.vx = dir * u * 11;
    ball.vy = -u * 2.6;
    matchEvent('shot');
    return;
  }
  const power = Math.max(u * 4.5, Math.hypot(ball.vx, ball.vy) * 0.75);
  ball.vx = nx * power + player.vx * 0.4 + dir * u * 1.4;
  ball.vy = ny * power - u * 2;
  matchEvent('kick');
}

function updateMatch(dt) {
  if (net && !net.host) return updateGuest(dt);
  const u = unit(), step = MATCH.playerSpeed * u * dt;
  // Aynı tablette A ve D soldaki oyuncunun, ok tuşları sağdaki oyuncunundur. Online maçta ikisi de olur.
  if (net ? keys.a || keys.left : duo ? keys.a : keys.left) targetX -= step;
  if (net ? keys.d || keys.right : duo ? keys.d : keys.right) targetX += step;
  targetX = Math.max(0, Math.min(duo ? W / 2 - u * 0.4 : W, targetX));
  movePlayer(me, targetX, MATCH.playerSpeed * u, dt);
  if (duo) {
    if (!net && keys.left) rival.targetX -= step;
    if (!net && keys.right) rival.targetX += step;
    rival.targetX = Math.max(W / 2 + u * 0.4, Math.min(W, rival.targetX));
    movePlayer(rival, rival.targetX, MATCH.playerSpeed * u, dt);
  }
  if (kickoffIn > 0) {
    kickoffIn -= dt;
    return;
  }
  for (const player of [me, rival]) {
    for (const timer of ['shotIn', 'stun', 'slow', 'giant', 'wall', 'bolt']) player[timer] = Math.max(0, (player[timer] ?? 0) - dt);
  }
  updateBoxes(dt);
  if (!duo) moveRival(dt);

  // Küçük adımlar hızlı topun oyuncunun içinden geçmesini önler.
  for (let i = 0; i < 3; i++) {
    moveBall(dt / 3);
    kickBall(me, 1, !duo && has('wide') ? 0.66 : 0.5);
    kickBall(rival, -1, 0.5);
    if (checkGoal()) return;
  }
}

/** Bilgisayar rakip: top kendi yarısına yaklaşınca arkasına geçer, yoksa kalesinin önünde bekler. */
function moveRival(dt) {
  const u = unit();
  const smart = Math.min(5.5, (MATCH.rivalSpeed + (level - 1) * MATCH.rivalStep) * difficulty().speed * slowdown());
  // Top uzaktayken yakınındaki güç balonuna gider.
  const box = save.difficulty > 0 && ball.x < W * 0.42 && !rival.power && boxes.find((b) => b.x > W * 0.5);
  if (box && Math.abs(box.x - rival.x) < u * 0.5 && box.up > 0.9) hop(rival);
  movePlayer(rival, ball.x > W * 0.42 ? ball.x + u * 0.4 : box ? box.x : W * 0.75, smart * u, dt);
  if (Math.abs(ball.x - rival.x) < u * 1.1 && ball.y < groundY() - u * 1.1 && ball.y > groundY() - u * 2.6 && Math.random() < dt * (1.5 + level * 0.5)) hop(rival);
}

function moveBall(dt) {
  const u = unit(), r = u * ballSize(), floor = groundY() - r;
  ball.vy += MATCH.gravity * (twist() === 'ay' ? 0.5 : 1) * u * dt;
  if (twist() === 'ruzgar') ball.vx += Math.sin(time * 0.9) * u * 3.5 * dt;
  const speed = Math.hypot(ball.vx, ball.vy);
  const limit = Math.min(1, (MATCH.maxBall * u) / (speed || 1));
  ball.vx *= limit;
  ball.vy *= limit;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.spin += (ball.vx / u) * dt * 3;
  if (ball.y > floor) {
    ball.y = floor;
    ball.vy = -Math.abs(ball.vy) * 0.7;
    ball.vx *= 0.98;
  }
  if (ball.y < r) {
    ball.y = r;
    ball.vy = Math.abs(ball.vy) * 0.7;
  }
  // Kale direğinin üstüne düşen top sahaya geri seker.
  const overLeft = ball.x < goalWidth(), overRight = ball.x > W - goalWidth();
  if ((overLeft || overRight) && ball.vy > 0 && ball.y < goalTop() && ball.y + r > goalTop()) {
    ball.y = goalTop() - r;
    ball.vy = -Math.abs(ball.vy) * 0.6 - u * 2;
    ball.vx = (overLeft ? 1 : -1) * u * 3;
  }
  // Duvar gücü: kalenin önünden geçirmez.
  if (ball.y >= goalTop()) {
    const line = goalWidth() + r;
    if (me.wall > 0 && ball.x < line) { ball.x = line; ball.vx = Math.max(u * 2, Math.abs(ball.vx)); }
    if (rival.wall > 0 && ball.x > W - line) { ball.x = W - line; ball.vx = -Math.max(u * 2, Math.abs(ball.vx)); }
  }
  if (ball.y < goalTop()) {
    if (ball.x < r) ball.vx = Math.abs(ball.vx);
    if (ball.x > W - r) ball.vx = -Math.abs(ball.vx);
  }
  ball.x = Math.max(r, Math.min(W - r, ball.x));
  // Top iki oyuncunun arasında sıkışırsa havaya fırlat.
  ball.still = speed < u * 1.2 ? ball.still + dt : 0;
  if (ball.still > 1.5) {
    ball.vy = -u * 7;
    ball.vx = (Math.random() - 0.5) * u * 3;
    ball.still = 0;
  }
}

function checkGoal() {
  if (ball.y < goalTop()) return false;
  const mine = ball.x > W - goalWidth() * 0.6, theirs = ball.x < goalWidth() * 0.6;
  if (!mine && !theirs) return false;
  if (mine) myGoals++;
  else rivalGoals++;
  matchEvent('goal', mine ? 0 : 1);
  updateHud();
  if (duo && Math.max(myGoals, rivalGoals) >= MATCH.goals) finishDuo();
  else if (myGoals >= MATCH.goals) winLevel();
  else if (rivalGoals >= rivalNeeds()) loseLevel();
  else kickoff(mine ? 1 : -1);
  return true;
}

/** Maç sonu. Rekor ve açılan kahramanlar değişmez; rövanş sıradaki dünyada oynanır. */
function finishDuo() {
  netFinish();
  const n = myGoals > rivalGoals ? 0 : 1;
  const won = net && net.host === (n === 0);
  const winner = DUO.players[n];
  for (let i = 0; i < 12; i++) burst(Math.random() * W, Math.random() * H * 0.6, PARTY[i % PARTY.length]);
  showMessage({
    title: net ? (won ? 'Kazandın! 🏆' : 'Harika maçtı! 💪') : `${winner.icon} ${winner.name} kazandı! 🏆`,
    text: `${duoHero(n).name} maçı ${Math.max(myGoals, rivalGoals)} - ${Math.min(myGoals, rivalGoals)} aldı. İkiniz de harikaydınız!`,
    button: '🔄 RÖVANŞ',
    hero: duoHero(n),
    mood: 'cheer',
    action: () => { if (net) return netRematch(); level++; startLevel(); },
  });
  const hero = duoHero(n);
  setTimeout(() => heroVoice(hero), 1000);
  $('msgStars').hidden = false;
  $('msgStars').textContent = `⭐ +${addStars(REWARDS.duo)} yıldız! (Toplam ${save.stars})`;
  // Hızlı hızlı dokunan parmaklar yanlışlıkla düğmeye basmasın.
  const buttons = [$('msgButton'), $('msgMenu')];
  for (const button of buttons) button.disabled = true;
  setTimeout(() => { for (const button of buttons) button.disabled = false; }, 900);
}

/** İki kişilikte oyuncunun rengi: yerde halka, başının üstünde ok. */
function drawMarker(player, color) {
  const u = unit(), ground = groundY(), top = ground - player.air - u * (1.2 + Math.sin(time * 5) * 0.04);
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(player.x, ground + 4, u * 0.5, u * 0.12, 0, 0, 7); ctx.stroke();
  shape(ctx, color, (p) => { p.moveTo(player.x - u * 0.15, top - u * 0.18); p.lineTo(player.x + u * 0.15, top - u * 0.18); p.lineTo(player.x, top); p.closePath(); });
}

function drawEmoji(icon, x, y, size) {
  ctx.font = `${size}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#000';
  ctx.fillText(icon, x, y);
}

/** Güç balonları, duvarlar, yıldırım ve oyuncuların üstündeki işaretler. */
function drawPowers() {
  const u = unit(), ground = groundY();
  for (const box of boxes) {
    if (box.left < 2 && Math.floor(time * 8) % 2) continue;   // kaybolmadan önce yanıp söner
    const y = ground - box.up * u + Math.sin(time * 4) * u * 0.06;
    shape(ctx, 'rgba(255,255,255,.85)', (p) => { p.arc(box.x, y, u * 0.34, 0, 7); });
    drawEmoji(MATCH_POWERS[box.kind].icon, box.x, y, u * 0.38);
  }
  [me, rival].forEach((player, n) => {
    if (player.wall > 0) {
      const x = n ? W - goalWidth() : goalWidth(), h = (ground - goalTop()) / 6;
      for (let i = 0; i < 6; i++) shape(ctx, i % 2 ? '#e2703a' : '#f08a4b', (p) => { p.rect(x - u * 0.11, goalTop() + i * h, u * 0.22, h); });
    }
    const top = ground - player.air - u * (bodyScale(player) + (duo ? 0.55 : 0.3));
    if (player.stun > 0) drawEmoji('💫', player.x + Math.sin(time * 8) * u * 0.15, top, u * 0.4);
    else if (player.slow > 0) drawEmoji('🐌', player.x, top, u * 0.4);
    if (player.bolt > 0) {
      const path = (p) => { p.moveTo(player.x - u * 0.1, 0); for (let i = 1; i <= 6; i++) p.lineTo(player.x + (i % 2 ? 1 : -1) * u * 0.2, ((ground - u * 0.5) * i) / 6); };
      for (const [color, width] of [[INK, 16], ['#ffe14d', 9]]) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.beginPath(); path(ctx); ctx.stroke(); }
    }
  });
}

function drawGoal(x, flip) {
  const w = goalWidth(), top = goalTop(), h = groundY() - top;
  ctx.save();
  ctx.translate(x, top);
  ctx.scale(flip, 1);
  ctx.strokeStyle = 'rgba(255,255,255,.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 1; i < 5; i++) { ctx.moveTo((w * i) / 5, 0); ctx.lineTo((w * i) / 5, h); }
  for (let i = 1; i < 9; i++) { ctx.moveTo(0, (h * i) / 9); ctx.lineTo(w, (h * i) / 9); }
  ctx.stroke();
  for (const [color, width] of [[INK, 12], ['#fff', 7]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h); ctx.stroke();
  }
  ctx.restore();
}

function drawMatch() {
  const u = unit(), ground = groundY();
  ctx.strokeStyle = 'rgba(255,255,255,.8)';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(W / 2, ground + 4); ctx.lineTo(W / 2, H); ctx.stroke();
  drawGoal(0, 1);
  drawGoal(W, -1);
  for (const player of [me, rival]) {
    if (player.shotIn > 0) continue;
    ctx.strokeStyle = '#ffd21f';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(player.x, ground - u * 0.5 * bodyScale(player) - player.air, u * bodyScale(player) * (0.68 + Math.sin(time * 10) * 0.04), 0, 7); ctx.stroke();
  }
  const drawRunner = (player, hero) => drawHero(ctx, hero, player.x, ground - u * 0.48 * bodyScale(player) - player.air, u * bodyScale(player), time, player.stun > 0 ? 'ouch' : cheerLeft > 0 && player === cheerPlayer ? 'cheer' : 'happy', Math.abs(player.vx) > u * 0.3 ? Math.sin(time * 16) : 0);
  if (duo) {
    [me, rival].forEach((player, n) => {
      drawMarker(player, DUO.players[n].color);
      drawRunner(player, duoHero(n));
    });
  } else drawRunner(me, currentHero());
  if (!duo) drawVillain(ctx, rival.look, rival.x, ground - u * 0.45 * bodyScale(rival) - rival.air, u * 1.1 * bodyScale(rival), time);
  drawPowers();
  ctx.save();
  ctx.translate(ball.x, ball.y);
  ctx.rotate(ball.spin);
  ctx.scale((u * ballSize()) / 36, (u * ballSize()) / 36);
  shape(ctx, '#fff', (p) => p.arc(0, 0, 35, 0, 7));
  ctx.fillStyle = '#ff3d81';
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = PARTY[i];
    ctx.beginPath(); ctx.arc(Math.cos(i * 1.257) * 25, Math.sin(i * 1.257) * 25, 7, 0, 7); ctx.fill();
  }
  ctx.restore();
  if (duo && kickoffIn > 0 && myGoals + rivalGoals === 0) {
    DUO.players.forEach((player, n) => drawText(net ? (net.host === (n === 0) ? 'SEN' : '') : player.name, W * (0.25 + n * 0.5), H * 0.3, u * 0.5, player.color));
  }
  if (kickoffIn > 0) drawText(`${myGoals} - ${rivalGoals}`, W / 2, H * 0.45, u * 0.9, '#ffd21f');
}
