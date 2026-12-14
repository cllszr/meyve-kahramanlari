// ---------- MAÇ MODU: kahramanın solda, rakip sağda. Üç gol atan kazanır. ----------
// Uzunluklar "boy" cinsindendir: unit() bir oyuncunun ekrandaki boyudur.
const MATCH = { goals: 3, gravity: 9, jump: 5.6, playerSpeed: 7, rivalSpeed: 2.3, rivalStep: 0.3, maxBall: 12 };

// İki kişilik maç: kahraman güçleri kapalıdır, iki oyuncu eşittir. Herkes kendi yarı sahasında oynar.
const DUO = {
  shotWait: 7,      // süper şut kaç saniyede dolar
  openHeroes: 4,    // az bölüm geçilmiş olsa bile seçilebilen kahraman sayısı
  players: [{ name: 'Mavi', icon: '🔵', color: '#2f7bff' }, { name: 'Kırmızı', icon: '🔴', color: '#f0263c' }],
};

// me soldaki, rival sağdaki oyuncudur. duo true ise rival'ı da bir insan oynatır.
let ball, me, rival, duo = false, myGoals = 0, rivalGoals = 0, kickoffIn = 0;
const unit = () => Math.max(46, Math.min(140, W * 0.13, H * 0.24));
const goalWidth = () => unit() * 0.75;
const goalTop = () => groundY() - unit() * 2.1;
const rivalNeeds = () => MATCH.goals + (!duo && has('heart') ? 1 : 0);
const shotWait = () => (duo ? DUO.shotWait : has('bolt') || has('long') ? 5 : 8);
const duoHero = (n) => HEROES[save.duo[n]] ?? HEROES[n];

function startMatch() {
  myGoals = rivalGoals = 0;
  me = { shotIn: !duo && has('start') ? 0 : shotWait() };
  // Bilgisayarın yönettiği rakip yalnızca Zor ve Efsane'de süper şut atar.
  const wait = difficulty().rivalShot || Infinity;
  rival = { look: VILLAIN_LOOKS[(level - 1) % VILLAIN_LOOKS.length], shotIn: duo ? shotWait() : wait, wait: duo ? undefined : wait };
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

function hop(player) {
  if (player.air > 0) return false;
  player.speed = MATCH.jump * unit();
  player.air = 0.01;
  return true;
}

function movePlayer(player, goalX, speed, dt) {
  const edge = goalWidth() * 0.7;
  const wanted = Math.max(edge, Math.min(W - edge, goalX));
  const step = Math.max(-speed * dt, Math.min(speed * dt, wanted - player.x));
  player.x += step;
  player.vx = step / dt;
  if (player.air > 0) {
    player.air += player.speed * dt;
    player.speed -= MATCH.gravity * 1.5 * unit() * dt;
    if (player.air <= 0) player.air = player.speed = 0;
  }
}

/** dir: oyuncunun hücum yönü (sağ 1, sol -1). */
function kickBall(player, dir, radius) {
  const u = unit();
  const py = groundY() - u * 0.5 - player.air;
  const dx = ball.x - player.x, dy = ball.y - py;
  const dist = Math.hypot(dx, dy) || 1;
  const reach = radius * u + u * 0.28;
  if (dist >= reach) return;
  const nx = dx / dist, ny = dy / dist;
  ball.x = player.x + nx * reach;
  ball.y = Math.min(groundY() - u * 0.28, py + ny * reach);
  if (player.shotIn <= 0) {
    player.shotIn = player.wait ?? shotWait();
    ball.vx = dir * u * 11;
    ball.vy = -u * 2.6;
    burst(ball.x, ball.y, '#ffd21f', 'SÜPER ŞUT!');
    SOUNDS.power();
    return;
  }
  const power = Math.max(u * 4.5, Math.hypot(ball.vx, ball.vy) * 0.75);
  ball.vx = nx * power + player.vx * 0.4 + dir * u * 1.4;
  ball.vy = ny * power - u * 2;
  SOUNDS.jump();
}

function updateMatch(dt) {
  const u = unit(), step = MATCH.playerSpeed * u * dt;
  // İki kişilikte A ve D soldaki oyuncunun, ok tuşları sağdaki oyuncunundur.
  if (duo ? keys.a : keys.left) targetX -= step;
  if (duo ? keys.d : keys.right) targetX += step;
  targetX = Math.max(0, Math.min(duo ? W / 2 - u * 0.4 : W, targetX));
  movePlayer(me, targetX, MATCH.playerSpeed * u, dt);
  if (duo) {
    if (keys.left) rival.targetX -= step;
    if (keys.right) rival.targetX += step;
    rival.targetX = Math.max(W / 2 + u * 0.4, Math.min(W, rival.targetX));
    movePlayer(rival, rival.targetX, MATCH.playerSpeed * u, dt);
  }
  if (kickoffIn > 0) {
    kickoffIn -= dt;
    return;
  }
  for (const player of [me, rival]) player.shotIn = Math.max(0, player.shotIn - dt);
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
  movePlayer(rival, ball.x > W * 0.42 ? ball.x + u * 0.4 : W * 0.75, smart * u, dt);
  if (Math.abs(ball.x - rival.x) < u * 1.1 && ball.y < groundY() - u * 1.1 && ball.y > groundY() - u * 2.6 && Math.random() < dt * (1.5 + level * 0.5)) hop(rival);
}

function moveBall(dt) {
  const u = unit(), r = u * 0.28, floor = groundY() - r;
  ball.vy += MATCH.gravity * u * dt;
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
  const happy = mine || duo;   // iki kişilikte her gol kutlanır
  for (let i = 0; i < (happy ? 4 : 1); i++) burst(W / 2 + (i - 1.5) * 60, H * 0.35, PARTY[i], i ? '' : happy ? 'GOOOL!' : 'Rakip attı!');
  if (happy) SOUNDS.win();
  else SOUNDS.hit();
  updateHud();
  if (duo && Math.max(myGoals, rivalGoals) >= MATCH.goals) finishDuo();
  else if (myGoals >= MATCH.goals) winLevel();
  else if (rivalGoals >= rivalNeeds()) loseLevel();
  else kickoff(mine ? 1 : -1);
  return true;
}

/** Maç sonu. Rekor ve açılan kahramanlar değişmez; rövanş sıradaki dünyada oynanır. */
function finishDuo() {
  const n = myGoals > rivalGoals ? 0 : 1;
  const winner = DUO.players[n];
  for (let i = 0; i < 12; i++) burst(Math.random() * W, Math.random() * H * 0.6, PARTY[i % PARTY.length]);
  showMessage({
    title: `${winner.icon} ${winner.name} kazandı! 🏆`,
    text: `${duoHero(n).name} maçı ${Math.max(myGoals, rivalGoals)} - ${Math.min(myGoals, rivalGoals)} aldı. İkiniz de harikaydınız!`,
    button: '🔄 RÖVANŞ',
    hero: duoHero(n),
    action: () => { level++; startLevel(); },
  });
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
    ctx.beginPath(); ctx.arc(player.x, ground - u * 0.5 - player.air, u * (0.68 + Math.sin(time * 10) * 0.04), 0, 7); ctx.stroke();
  }
  const drawRunner = (player, hero) => drawHero(ctx, hero, player.x, ground - u * 0.48 - player.air, u, time, 'happy', Math.abs(player.vx) > u * 0.3 ? Math.sin(time * 16) : 0);
  if (duo) {
    [me, rival].forEach((player, n) => {
      drawMarker(player, DUO.players[n].color);
      drawRunner(player, duoHero(n));
    });
  } else drawRunner(me, currentHero());
  if (!duo) drawVillain(ctx, rival.look, rival.x, ground - u * 0.45 - rival.air, u * 1.1, time);
  ctx.save();
  ctx.translate(ball.x, ball.y);
  ctx.rotate(ball.spin);
  ctx.scale(u * 0.0078, u * 0.0078);
  shape(ctx, '#fff', (p) => p.arc(0, 0, 35, 0, 7));
  ctx.fillStyle = '#ff3d81';
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = PARTY[i];
    ctx.beginPath(); ctx.arc(Math.cos(i * 1.257) * 25, Math.sin(i * 1.257) * 25, 7, 0, 7); ctx.fill();
  }
  ctx.restore();
  if (duo && kickoffIn > 0 && myGoals + rivalGoals === 0) {
    DUO.players.forEach((player, n) => drawText(player.name, W * (0.25 + n * 0.5), H * 0.3, u * 0.5, player.color));
  }
  if (kickoffIn > 0) drawText(`${myGoals} - ${rivalGoals}`, W / 2, H * 0.45, u * 0.9, '#ffd21f');
}
