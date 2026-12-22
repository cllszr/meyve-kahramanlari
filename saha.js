// ---------- SAHA MODU: yukarıdan bakılan futbol ----------
// Kahramanlar yuvarlakların içindedir. Parmakla (joystick) her yöne gidilir; ŞUT sert, PAS yumuşak vurur.
// Klavye: ok tuşları veya WASD ile yürü, boşluk veya X ile şut, Z veya C ile pas.
// Uzunluklar saha birimidir; saha ekrana sığdırılır. Dikey ekranda döner, kırmızı takımdakiler için ters çevrilir:
// herkes kendi kalesini altta (yatayda solda) görür. Online oyun sahanet.js içindedir.
const SAHA = {
  // depth: kale ağının derinliği. player, ball: yarıçaplar. margin: oyuncular çizginin bu kadar dışına çıkabilir. pad: çizginin dışında ekranda görünen yer.
  // pace: hız, şut ve pas bu kadar katına çıkar (büyük sahada koşmak uzun sürmesin).
  fields: {
    kucuk: { name: 'Küçük saha', w: 1000, h: 560, goal: 190, depth: 52, player: 30, ball: 20, margin: 70, pad: 30, pace: 1 },
    buyuk: { name: 'Büyük saha', w: 1600, h: 900, goal: 340, depth: 64, player: 40, ball: 26, margin: 44, pad: 44, pace: 1.15 },
  },
  speed: 270,            // oyuncunun en yüksek hızı (saniyede birim)
  grip: 10,              // oyuncu ne kadar çabuk hızlanıp durur ve döner
  kick: 640,             // şutun topa kattığı hız
  pass: 340,             // pasın topa kattığı hız
  reach: 12,             // topa bu kadar uzaktan da vurulabilir
  ballSlow: 0.55,        // top her saniye hızının bu kadarını korur
  goals: 3,              // maçı kazanmak için gol
  // Zorluğa göre (Kolay, Normal, Zor, Efsane) bilgisayar oyuncuları:
  botSpeed: [0.6, 0.74, 0.88, 0.97],   // hız (oyuncunun hızına oranı); her bölüm biraz artar
  botAim: [0.3, 0.18, 0.1, 0.05],      // şutta sapma (radyan)
  botWait: [1.1, 0.75, 0.5, 0.35],     // iki şut arası bekleme (saniye)
};
// Eğlenceli sahalar: konumlar sahanın oranıdır (0-1), boylar küçük sahaya göre (büyük sahada büyür).
const SAHA_THEMES = {
  normal: { name: '🌿 Normal', grass: ['#5cb04c', '#66bb55'] },
  langirt: { name: '🌀 Langırt', grass: ['#4f9f63', '#58ab6c'],   // tampona çarpan top hızla seker
    bumpers: [[0.3, 0.28], [0.3, 0.72], [0.7, 0.28], [0.7, 0.72], [0.5, 0.11], [0.5, 0.89]], bumper: 28, kick: 560 },
  bahce: { name: '🍉 Meyve bahçesi', grass: ['#6cbf4a', '#77c956'],   // kocaman meyveler arada yuvarlanır
    fruits: [['🍉', 0.27, 0.3], ['🍎', 0.73, 0.7], ['🍊', 0.27, 0.7], ['🍇', 0.73, 0.3]], fruit: 36 },
  buz: { name: '🧊 Buz pisti', grass: ['#5cb04c', '#66bb55'],   // ortadaki buz gölünde kayılır
    ice: { rx: 0.2, ry: 0.34, grip: 0.15, ballSlow: 0.85 } },
};
const SAHA_COLORS = [{ fill: '#3d8bff', dark: '#1d5fd6', icon: '🔵' }, { fill: '#ff4d5e', dark: '#c4243a', icon: '🔴' }];

// pitch: { field, players, ball, posts, score: [mavi, kırmızı], pause, scoredBy, mySide, events }
// Oyuncunun ctl'si: 'me' (bu cihaz), 'remote' (online arkadaş), 'bot' (bilgisayar), 'ghost' (online'da başkasının oyuncusu)
let pitch = null;
const sahaKeys = { up: false, down: false, left: false, right: false, kick: false, pass: false };
let stick = null, kickHeld = false, kickPress = 0, passPress = 0, kickCount = 0, passCount = 0;

const sahaPrefs = () => {
  if (!save.saha || typeof save.saha !== 'object') save.saha = {};
  if (save.saha.team !== 2) save.saha.team = 1;
  if (!SAHA.fields[save.saha.field]) save.saha.field = 'kucuk';
  if (!SAHA_THEMES[save.saha.theme]) save.saha.theme = 'normal';
  return save.saha;
};
const sahaTilt = () => H > W;   // dikey ekranda saha döner
const fieldOf = () => pitch.field;
const humanCtl = (p) => p.ctl === 'me' || p.ctl === 'remote';

// Tabelaya ve düğmelere kalan yer (ekrandan ölçülür: çentikli telefonlarda tabela daha aşağıdadır).
// Yatayda düğmeler sahayı kapatmaz. Üç düzen denenir, saha en büyük hangisinde çıkıyorsa o seçilir:
// büyük düğmeler altta (kareye yakın ekran), "low": ince düğmeler en altta yan yana, saha yukarıda (kısa ekran),
// "column": düğmeler sağda üst üste (çok uzun ve dar telefon; yalnızca belirgin büyük olursa).
let sahaRoom = { key: '', top: 64, bottom: 96, column: null, half: Infinity };
function measureSaha() {
  const key = [W, H, pitch.fieldKey, Math.floor(time)].join();   // saniyede bir yeter
  if ($('hud').hidden || $('pass').hidden || key === sahaRoom.key) return;   // mola ve sonuç ekranında son ölçü kalır
  const low = (id) => $(id).getBoundingClientRect().bottom;
  const layout = (name) => { for (const other of ['low', 'column']) document.body.classList.toggle(other, other === name); };
  const room = { key, top: 0, bottom: 0, column: null, half: Infinity };
  const scale = (one) => { sahaRoom = one; return sahaView().k; };
  layout('');
  // Dikeyde kale ortada, düğmeler köşededir: yalnızca tabelanın altı boş kalsa yeter.
  if (sahaTilt()) { sahaRoom = { ...room, top: low('progress') + 6, bottom: H - $('pass').offsetTop + 12 }; return; }
  const under = { ...room, top: Math.max(low('progress'), low('pause')) + 6, bottom: H - $('kick').offsetTop };
  layout('low');   // duraklat ve ses sağ köşede üst üste: sahanın çizgisi onların solunda biter
  const flat = { ...room, top: low('progress') + 2, bottom: H - $('kick').offsetTop, half: $('pause').getBoundingClientRect().left - 4 - W / 2 };
  layout('column');
  const beside = { ...room, top: under.top, column: { left: $('kick').offsetLeft - 6, top: $('pass').offsetTop - 6 } };
  const sizes = [[scale(under) * 1.02, under, ''], [scale(flat), flat, 'low'], [scale(beside) / 1.08, beside, 'column']];
  const [, best, name] = sizes.sort((a, b) => b[0] - a[0])[0];
  sahaRoom = best;
  layout(name);
}

/** Saha birimini ekrana çeviren ölçek ve konum. */
function sahaView() {
  const { w, h, pad, goal, depth } = fieldOf(), tilt = sahaTilt(), { top, bottom, column, half } = sahaRoom;
  const net = depth + 8, fw = w + net * 2, fh = h + pad * 2, y = top + (H - top - bottom) / 2;
  let x = W / 2, k = tilt ? Math.min(W / fh, (H - top - bottom) / fw) : Math.min(W / fw, (H - top - bottom) / fh, half / (w / 2));
  if (column && !tilt) {
    // Sahanın sağ çizgisi düğmelerin solunda biter; kale ağı düğmelerin üstünde kalıyorsa sağa taşabilir.
    const tall = (H - top) / fh;
    let right = w / 2;
    k = Math.min(tall, column.left / (w + net));
    if (y + (goal / 2) * k > column.top) { right += net; k = Math.min(tall, column.left / fw); }
    x = Math.min(W / 2, column.left - right * k);
  }
  return { tilt, flip: pitch.mySide === 1, k, x, y };
}
function toScreen(x, y) {
  const v = sahaView(), { w, h } = fieldOf();
  let dx = (x - w / 2) * v.k, dy = (y - h / 2) * v.k;
  if (v.flip) { dx = -dx; dy = -dy; }
  return v.tilt ? { x: v.x + dy, y: v.y - dx } : { x: v.x + dx, y: v.y + dy };
}
/** Ekrandaki bir yön (sağ, aşağı) sahada hangi yöne gider. */
function screenToField(sx, sy) {
  const d = sahaTilt() ? { x: -sy, y: sx } : { x: sx, y: sy };
  return pitch.mySide === 1 ? { x: -d.x, y: -d.y } : d;
}

/** Bilgisayara karşı: seçilen takım boyu ve saha. Online'da kadroyu sahanet.js verir. */
function startSaha() {
  if (sahaNet?.playing) return startSahaOnline();
  const { team, field, theme } = sahaPrefs();
  const open = HEROES.filter((hero, i) => i !== save.hero && !heroLocked(i));
  const others = HEROES.filter((hero, i) => i !== save.hero);
  const lineup = [];
  for (let side = 0; side < 2; side++) {
    for (let i = 0; i < team; i++) {
      const me = side === 0 && i === 0;
      lineup.push({ side, ctl: me ? 'me' : 'bot', hero: me ? currentHero() : pickHero(side === 0 && open.length ? open : others) });
    }
  }
  buildPitch(field, lineup, 0, theme);
  if (level === 1) sparks.push({ x: W / 2, y: H * 0.42, vx: 0, vy: -8, life: 3.5, text: 'ŞUT sert, PAS yumuşak!' });
}
const pickHero = (list) => list.splice(Math.floor(Math.random() * list.length), 1)[0] ?? HEROES[0];

function buildPitch(fieldKey, lineup, mySide, themeKey = 'normal') {
  const field = SAHA.fields[fieldKey] ?? SAHA.fields.kucuk, theme = SAHA_THEMES[themeKey] ?? SAHA_THEMES.normal;
  const grow = field.player / 30;   // büyük sahada tampon ve meyveler de büyür
  const things = [
    ...(theme.bumpers ?? []).map(([fx, fy]) => ({ kind: 'bumper', x: field.w * fx, y: field.h * fy, r: theme.bumper * grow, inv: 0, vx: 0, vy: 0, flash: 0 })),
    ...(theme.fruits ?? []).map(([icon, fx, fy]) => ({ kind: 'fruit', icon, home: [field.w * fx, field.h * fy], x: 0, y: 0, r: theme.fruit * grow, inv: 0.35, vx: 0, vy: 0 })),
  ];
  const g = field.goal / 2, mid = field.h / 2;
  pitch = {
    field,
    fieldKey: SAHA.fields[fieldKey] ? fieldKey : 'kucuk',
    mySide,
    theme,
    things,
    touch: -1,     // topa en son dokunan oyuncu (gol sevinci için)
    party: null,   // gol atanın sevinci: { who, t, style }
    players: lineup.map((p) => ({ ...p, x: 0, y: 0, vx: 0, vy: 0, r: field.player, inv: 0.5, wait: 0, kicking: 0, input: { x: 0, y: 0 }, held: false, kickIn: 0, passIn: 0 })),
    ball: { x: 0, y: 0, vx: 0, vy: 0, r: field.ball, inv: 1 },
    posts: [[0, mid - g], [0, mid + g], [field.w, mid - g], [field.w, mid + g]].map(([x, y]) => ({ x, y, r: 8, inv: 0, vx: 0, vy: 0 })),
    score: [0, 0],
    pause: 0,
    scoredBy: -1,
    events: [],
  };
  stick = null;
  kickPress = passPress = 0;
  sahaKickoff(1);
}

/** Oyuncular kendi yarı sahalarına dizilir, top ortaya konur. */
function sahaKickoff(side) {
  const { players, ball, field } = pitch;
  Object.assign(ball, { x: field.w / 2, y: field.h / 2, vx: 0, vy: 0 });
  for (const fruit of pitch.things) if (fruit.home) Object.assign(fruit, { x: fruit.home[0], y: fruit.home[1], vx: 0, vy: 0 });
  pitch.touch = -1;
  pitch.party = null;
  for (let s = 0; s < 2; s++) {
    const spots = [[0.36, 0.5], [0.2, 0.27], [0.2, 0.73]];
    players.filter((p) => p.side === s).forEach((p, i) => {
      const [fx, fy] = spots[i % spots.length];
      const x = s === side && i === 0 ? 0.43 : fx;   // başlama vuruşunu yapan takımın ilk oyuncusu topa yakın durur
      Object.assign(p, { x: s === 0 ? field.w * x : field.w * (1 - x), y: field.h * fy, vx: 0, vy: 0, wait: 0.3 });
    });
  }
  pitch.pause = 0.9;
  pitch.scoredBy = -1;
}

function updateSaha(dt) {
  const p = pitch, guest = sahaNet?.playing && !sahaNet.host;
  if (p.party && (p.party.t -= dt) <= 0) p.party = null;
  for (const thing of p.things) thing.flash = Math.max(0, (thing.flash ?? 0) - dt);
  kickPress = Math.max(0, kickPress - dt);
  passPress = Math.max(0, passPress - dt);
  readLocalInput();
  if (guest && p.frozen) return;   // odayı kuran mola verdi
  if (p.pause > 0) {
    p.pause -= dt;
    if (p.scoredBy >= 0) moveDiscs(dt);   // gol sonrası top ağda yavaşlar
    if (guest || p.pause > 0 || p.scoredBy < 0) return;
    const winner = p.score[0] >= SAHA.goals ? 0 : p.score[1] >= SAHA.goals ? 1 : -1;
    if (winner >= 0) return sahaNet?.playing ? sahaNetEnd(winner) : winner === 0 ? winLevel() : loseLevel();
    return sahaKickoff(p.scoredBy === 0 ? 1 : 0);
  }
  const steps = Math.ceil(dt / (1 / 120)), step = dt / steps;
  for (let i = 0; i < steps && p.pause <= 0; i++) {
    for (const player of p.players) steerPlayer(player, step, guest);
    moveDiscs(step);
    if (!guest) sahaGoal();
  }
}

/** Bu cihazdaki oyuncunun isteği: parmak veya klavye. */
function readLocalInput() {
  const me = pitch.players.find((p) => p.ctl === 'me');
  if (!me) return;
  let sx = (sahaKeys.right ? 1 : 0) - (sahaKeys.left ? 1 : 0), sy = (sahaKeys.down ? 1 : 0) - (sahaKeys.up ? 1 : 0);
  if (stick) {
    // Joystick: parmak biraz kayınca tam hıza çıkar; dönmek için parmağı az oynatmak yeter.
    const dx = stick.x - stick.x0, dy = stick.y - stick.y0, len = Math.hypot(dx, dy), full = stickSize();
    if (len > full * 0.12) {
      const power = Math.min(1, len / (full * 0.5));
      sx = (dx / len) * power; sy = (dy / len) * power;
    }
  }
  const len = Math.hypot(sx, sy);
  if (len > 1) { sx /= len; sy /= len; }
  me.input = screenToField(sx, sy);
  me.held = kickHeld || sahaKeys.kick;
  me.kickIn = kickPress;
  me.passIn = passPress;
}

/** Oyuncunun istediği hız. Bilgisayar kendi düşünür; online'da başkasının oyuncusu son hızıyla süzülür. */
function steerPlayer(player, dt, guest) {
  player.wait = Math.max(0, player.wait - dt);
  player.kicking = Math.max(0, player.kicking - dt);
  if (player.ctl === 'ghost') return;
  if (player.ctl === 'remote') { player.kickIn = Math.max(0, player.kickIn - dt); player.passIn = Math.max(0, player.passIn - dt); }
  let want = player.input, top = SAHA.speed * fieldOf().pace;
  if (player.ctl === 'bot') {
    if (guest) return;
    top = botTop();
    want = botThink(player);
  } else if (!guest) {
    if (player.held || player.kickIn > 0) {
      player.kicking = Math.max(player.kicking, 0.05);
      if (tryKick(player, SAHA.kick)) { player.kickIn = 0; if (player.ctl === 'me') kickPress = 0; }
    }
    if (player.passIn > 0 && tryKick(player, SAHA.pass)) { player.passIn = 0; if (player.ctl === 'me') passPress = 0; }
  } else if (player.held || player.kickIn > 0) player.kicking = 0.05;   // vuruşu odayı kuran yapar
  const grip = Math.min(1, SAHA.grip * (onIce(player) ? pitch.theme.ice.grip : 1) * dt);
  player.vx += (want.x * top - player.vx) * grip;
  player.vy += (want.y * top - player.vy) * grip;
}

/** Top yakınsa vurur. aim: bilgisayarın şut sapması. Vurduysa true. */
function tryKick(player, power, aim = 0) {
  const { ball } = pitch;
  const dx = ball.x - player.x, dy = ball.y - player.y, d = Math.hypot(dx, dy);
  if (player.wait > 0 || d > player.r + ball.r + SAHA.reach) return false;
  let a = Math.atan2(dy, dx);
  if (aim) a += (Math.random() - 0.5) * 2 * aim;
  const push = power * fieldOf().pace;
  ball.vx += Math.cos(a) * push;
  ball.vy += Math.sin(a) * push;
  player.wait = player.ctl === 'bot' ? SAHA.botWait[save.difficulty] : 0.3;
  player.kicking = 0.15;
  pitch.touch = pitch.players.indexOf(player);
  sahaEvent('kick', power === SAHA.pass ? 1 : 0);
  return true;
}

// Ses ve parıltılar: online'da odayı kuran olayları herkese gönderir.
const SAHA_EVENTS = {
  kick(soft) { if (soft) beep([520, 700], 'sine', 0.08); else SOUNDS.jump(); },
  /** value: takım (0 mavi, 1 kırmızı) + 2 × (atan oyuncunun sırası + 1); kendi kalesine giderse atan yok. */
  goal(value) {
    const side = value % 2, who = (value >> 1) - 1, scorer = pitch.players[who];
    const ours = side === pitch.mySide;
    const at = toScreen(side === 0 ? fieldOf().w : 0, fieldOf().h / 2);
    pitch.party = scorer ? { who, t: 2.2, style: Math.floor(Math.random() * 3) } : null;   // zıpla, dön veya büyü
    if (ours) {
      for (let i = 0; i < 4; i++) burst(W / 2 + (i - 1.5) * 60, H * 0.4, PARTY[i], i ? '' : 'GOOOL!');
      if (scorer) sparks.push({ x: W / 2, y: H * 0.5, vx: 0, vy: -18, life: 2, text: `${scorer.hero.name} attı! 🎉` });
      burst(at.x, at.y, '#ffd21f');
      SOUNDS.win();
      cheer(null, 1.6);
      if (scorer) setTimeout(() => heroVoice(scorer.hero), 450);   // golcü kendi sesiyle sevinir
    } else {
      burst(W / 2, H * 0.4, '#ff4d5e', 'Rakip attı!');
      SOUNDS.hit();
    }
  },
};
function sahaEvent(kind, value) {
  SAHA_EVENTS[kind](value);
  if (sahaNet?.host) pitch.events.push([kind, value]);
}

// ---------- BİLGİSAYAR OYUNCULARI ----------
/** Takımda topa en yakın olan saldırır; diğerleri savunur. Takımdaki insan topa en yakınsa bilgisayar pas için açılır. */
function botThink(bot) {
  const { ball, players, field } = pitch;
  const attack = bot.side === 0 ? 1 : -1;   // hangi yöne atıyor
  const goalX = bot.side === 0 ? field.w : 0, homeX = bot.side === 0 ? 0 : field.w;
  const team = players.filter((p) => p.side === bot.side);
  const near = [...team].sort((a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y));
  const bots = near.filter((p) => !humanCtl(p)), rank = bots.indexOf(bot);
  const humanFirst = humanCtl(near[0]);
  const danger = Math.abs(ball.x - homeX) < 260;

  if (rank === 0 && (!humanFirst || danger)) return botChase(bot, goalX);
  if (rank === 0) {   // pas için ileride açılır
    const side = bot.y < field.h / 2 ? -1 : 1;
    return goTo(bot, clampX(ball.x + attack * 220), field.h / 2 + side * Math.min(170, field.h * 0.3));
  }
  // Savunma: top ile kendi kalesi arasında durur.
  return goTo(bot, homeX + (ball.x - homeX) * 0.4, field.h / 2 + (ball.y - field.h / 2) * 0.6);
}

const botTop = () => SAHA.speed * fieldOf().pace * Math.min(1.05, SAHA.botSpeed[sahaNet?.playing ? sahaNet.difficulty : save.difficulty] + (level - 1) * 0.015);
const clampX = (x) => Math.max(40, Math.min(fieldOf().w - 40, x));

/** Topun arkasına geçer ve kaleye doğru sürer; top kaleye gidecekse şut çeker. */
function botChase(bot, goalX) {
  const { ball, field } = pitch, mid = field.h / 2;
  // Kalenin yanındaysa önce topu ortaya çeker (dar açıdan gol olmaz).
  const wide = Math.abs(goalX - ball.x) < 170 && Math.abs(ball.y - mid) > field.goal / 2;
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
  const skill = sahaNet?.playing ? sahaNet.difficulty : save.difficulty;
  if (onTarget(ball, -bx / bl, -by / bl, goalX)) tryKick(bot, SAHA.kick * 0.92, SAHA.botAim[skill]);
  if (behind > -0.93) return goTo(bot, ball.x - gx * (reach + 8), ball.y - gy * (reach + 8));   // tam arkasına geçer
  // Topu sürer: topun hızından biraz hızlı gider ki top yana kaçmasın.
  const along = ball.vx * gx + ball.vy * gy, move = goTo(bot, ball.x + gx * 10, ball.y + gy * 10, true);
  const pace = Math.min(1, Math.max(0.35, (along + 150) / botTop()));
  return { x: move.x * pace, y: move.y * pace };
}

/** Topa bu yönden vurulursa kaleye gider mi? */
function onTarget(ball, kx, ky, goalX) {
  const far = goalX - ball.x, { field } = pitch;
  if (kx * far <= 0 || Math.abs(far) > 650) return false;
  return Math.abs(ball.y + (far * ky) / kx - field.h / 2) < (field.goal / 2) * 0.8;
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
  const { players, ball, posts, field } = pitch;
  const slow = Math.pow(onIce(ball) ? pitch.theme.ice.ballSlow : SAHA.ballSlow, dt);
  ball.vx *= slow; ball.vy *= slow;
  moveFruits(dt);
  if (twist() === 'ruzgar') ball.vy += Math.sin(time * 0.7) * 60 * dt;
  const fast = Math.hypot(ball.vx, ball.vy);
  if (fast > 1100) { ball.vx *= 1100 / fast; ball.vy *= 1100 / fast; }
  for (const thing of [...players, ball]) { thing.x += thing.vx * dt; thing.y += thing.vy * dt; }

  const all = [...players, ball];
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      if (bounce(all[i], all[j], all[j] === ball ? 0.5 : 0.3) && all[j] === ball) pitch.touch = i;
    }
    for (const post of posts) bounce(all[i], post, 0.5);
    for (const thing of pitch.things) {
      if (!bounce(all[i], thing, 0.5) || thing.kind !== 'bumper' || all[i] !== ball) continue;
      // Langırt tamponu topu hızla geri iter
      const d = Math.hypot(ball.x - thing.x, ball.y - thing.y) || 1, nx = (ball.x - thing.x) / d, ny = (ball.y - thing.y) / d;
      const away = ball.vx * nx + ball.vy * ny, want = pitch.theme.kick;
      if (away < want) { ball.vx += nx * (want - away); ball.vy += ny * (want - away); }
      if (thing.flash < 0.1) beep([660, 990], 'square', 0.05);
      thing.flash = 0.3;
    }
  }
  const m = field.margin;
  for (const p of players) {
    p.x = Math.max(-m, Math.min(field.w + m, p.x));
    p.y = Math.max(-m, Math.min(field.h + m, p.y));
  }
  keepBallIn(ball);
}

const onIce = (thing) => {
  const ice = pitch.theme.ice, { w, h } = fieldOf();
  return Boolean(ice) && ((thing.x - w / 2) / (w * ice.rx)) ** 2 + ((thing.y - h / 2) / (h * ice.ry)) ** 2 < 1;
};

/** Meyve bahçesi: meyveler yavaşça durur, arada biri kendiliğinden yuvarlanır (online'da odayı kuran karar verir). */
function moveFruits(dt) {
  const fruits = pitch.things.filter((thing) => thing.kind === 'fruit');
  if (!fruits.length) return;
  const { w, h } = fieldOf(), guest = sahaNet?.playing && !sahaNet.host, slow = Math.pow(0.45, dt);
  for (const fruit of fruits) {
    if (!guest && Math.random() < dt * 0.2) {
      const a = Math.random() * Math.PI * 2;
      fruit.vx += Math.cos(a) * 150; fruit.vy += Math.sin(a) * 150;
    }
    fruit.vx *= slow; fruit.vy *= slow;
    fruit.x += fruit.vx * dt; fruit.y += fruit.vy * dt;
    if (fruit.x < fruit.r || fruit.x > w - fruit.r) { fruit.x = Math.max(fruit.r, Math.min(w - fruit.r, fruit.x)); fruit.vx *= -0.6; }
    if (fruit.y < fruit.r || fruit.y > h - fruit.r) { fruit.y = Math.max(fruit.r, Math.min(h - fruit.r, fruit.y)); fruit.vy *= -0.6; }
  }
  for (let i = 0; i < fruits.length; i++) {
    for (let j = i + 1; j < fruits.length; j++) bounce(fruits[i], fruits[j], 0.6);
    for (const post of pitch.posts) bounce(fruits[i], post, 0.5);
  }
}

/** İki yuvarlak çarpışır: iç içe girmez ve birbirini iter. Değdilerse true. */
function bounce(a, b, spring) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), gap = a.r + b.r - d;
  if (gap <= 0 || d === 0) return false;
  const nx = dx / d, ny = dy / d, inv = a.inv + b.inv;
  if (!inv) return false;
  a.x -= nx * gap * (a.inv / inv); a.y -= ny * gap * (a.inv / inv);
  b.x += nx * gap * (b.inv / inv); b.y += ny * gap * (b.inv / inv);
  const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (closing >= 0) return true;
  const j = (-(1 + spring) * closing) / inv;
  a.vx -= nx * j * a.inv; a.vy -= ny * j * a.inv;
  b.vx += nx * j * b.inv; b.vy += ny * j * b.inv;
  return true;
}

/** Top çizgilerden seker; yalnızca kale ağzından içeri girebilir. */
function keepBallIn(ball) {
  const { w, h, goal } = fieldOf(), r = ball.r, g = goal / 2, mid = h / 2, depth = fieldOf().depth;
  if (ball.x < 0 || ball.x > w) {   // kalenin içinde: ağ duvarları
    const back = ball.x < 0 ? -depth + r : w + depth - r;
    if (ball.x < 0 ? ball.x < back : ball.x > back) { ball.x = back; ball.vx *= -0.3; }
    if (ball.y < mid - g + r) { ball.y = mid - g + r; ball.vy = Math.abs(ball.vy) * 0.3; }
    if (ball.y > mid + g - r) { ball.y = mid + g - r; ball.vy = -Math.abs(ball.vy) * 0.3; }
    return;
  }
  const inMouth = Math.abs(ball.y - mid) < g;
  if (ball.y < r) { ball.y = r; ball.vy = Math.abs(ball.vy) * 0.75; }
  if (ball.y > h - r) { ball.y = h - r; ball.vy = -Math.abs(ball.vy) * 0.75; }
  if (!inMouth && ball.x < r) { ball.x = r; ball.vx = Math.abs(ball.vx) * 0.75; }
  if (!inMouth && ball.x > w - r) { ball.x = w - r; ball.vx = -Math.abs(ball.vx) * 0.75; }
}

/** Topun çoğu kale çizgisini geçince gol (side 0: mavi attı). Online'da yalnızca odayı kuran sayar. */
function sahaGoal() {
  const { ball, score, field, players, touch } = pitch;
  const over = ball.r * 0.5, side = ball.x > field.w + over ? 0 : ball.x < -over ? 1 : -1;
  if (side < 0) return;
  score[side]++;
  pitch.scoredBy = side;
  pitch.pause = 1.6;
  const who = players[touch]?.side === side ? touch : -1;   // kendi kalesine giden golde atan yok
  sahaEvent('goal', side + 2 * (who + 1));
  updateHud();
}

// ---------- ÇİZİM ----------
function drawSaha() {
  measureSaha();
  const v = sahaView(), { w, h, goal } = fieldOf(), g = goal / 2, mid = h / 2, depth = fieldOf().depth;
  ctx.fillStyle = '#3f8a3a';
  ctx.fillRect(-W, -H, W * 3, H * 3);
  ctx.save();
  ctx.translate(v.x, v.y);
  if (v.tilt) ctx.rotate(-Math.PI / 2);
  if (v.flip) ctx.rotate(Math.PI);
  ctx.scale(v.k, v.k);
  ctx.translate(-w / 2, -h / 2);
  // Çim şeritleri
  const m = fieldOf().margin, stripes = Math.round(w / 100);
  const theme = pitch.theme;
  ctx.fillStyle = theme.grass[0];
  ctx.fillRect(-m, -m, w + m * 2, h + m * 2);
  ctx.fillStyle = theme.grass[1];
  for (let i = 0; i < stripes; i += 2) ctx.fillRect((w / stripes) * i, 0, w / stripes, h);
  if (theme.ice) {   // buz gölü: parlak, üstünde çizikler
    ctx.fillStyle = 'rgba(214,244,255,.92)'; ctx.strokeStyle = '#8fd3f5'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.ellipse(w / 2, mid, w * theme.ice.rx, h * theme.ice.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 5;
    for (const [x, y, l] of [[-0.5, -0.4, 0.3], [0.15, -0.55, 0.22], [-0.2, 0.45, 0.35], [0.4, 0.2, 0.2]]) {
      ctx.beginPath(); ctx.moveTo(w / 2 + x * w * theme.ice.rx, mid + y * h * theme.ice.ry); ctx.lineTo(w / 2 + (x + l) * w * theme.ice.rx, mid + (y + l * 0.5) * h * theme.ice.ry); ctx.stroke();
    }
  }
  // Çizgiler
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, w, h);
  ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke();
  ctx.beginPath(); ctx.arc(w / 2, mid, h * 0.15, 0, Math.PI * 2); ctx.stroke();
  const boxW = w * 0.13, boxH = h * 0.6;
  for (const x of [0, w]) {
    const out = x ? 1 : -1;
    ctx.strokeRect(x ? w - boxW : 0, mid - boxH / 2, boxW, boxH);   // ceza sahası
    // Kale ağı, kalenin sahibinin renginde
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.fillRect(x ? w : -depth, mid - g, depth, g * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5;
    for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x, mid - g + (g * 2 * i) / 6); ctx.lineTo(x + out * depth, mid - g + (g * 2 * i) / 6); ctx.stroke(); }
    ctx.strokeStyle = SAHA_COLORS[x ? 1 : 0].dark; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x, mid - g); ctx.lineTo(x + out * depth, mid - g); ctx.lineTo(x + out * depth, mid + g); ctx.lineTo(x, mid + g); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 4;
  }
  for (const post of pitch.posts) {
    ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(post.x, post.y, post.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();

  // Tamponlar, meyveler, oyuncular ve top ekranda dik durur (saha dönse bile).
  for (const thing of pitch.things) drawSahaThing(thing, v.k);
  pitch.players.forEach((p, i) => drawDisc(p, v.k, i));
  const b = toScreen(pitch.ball.x, pitch.ball.y), br = pitch.ball.r * v.k;
  ctx.fillStyle = 'rgba(0,0,0,.2)';
  ctx.beginPath(); ctx.arc(b.x + br * 0.25, b.y + br * 0.3, br, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, br * 0.18);
  ctx.beginPath(); ctx.arc(b.x, b.y, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(b.x, b.y, br * 0.38, 0, Math.PI * 2); ctx.fill();

  drawStick();
  if (pitch.pause > 0 && pitch.scoredBy < 0) {
    const [blue, red] = pitch.score;
    drawText(pitch.mySide ? `${red} - ${blue}` : `${blue} - ${red}`, W / 2, H * 0.3, Math.min(W, H) * 0.12, '#ffd21f');
  }
}

function drawSahaThing(thing, k) {
  const s = toScreen(thing.x, thing.y), r = thing.r * k;
  ctx.fillStyle = 'rgba(0,0,0,.2)';
  ctx.beginPath(); ctx.arc(s.x + r * 0.1, s.y + r * 0.14, r, 0, Math.PI * 2); ctx.fill();
  if (thing.kind === 'bumper') {   // langırt tamponu: çarpınca parlar
    const glow = thing.flash > 0 ? 1 + thing.flash * 0.6 : 1;
    ctx.fillStyle = thing.flash > 0 ? '#fff6a8' : '#ff5fc8'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, r * 0.14);
    ctx.beginPath(); ctx.arc(s.x, s.y, r * glow, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd21f';
    ctx.beginPath(); ctx.arc(s.x, s.y, r * 0.55 * glow, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    return;
  }
  ctx.fillStyle = '#000';   // gölgenin saydamlığı meyveye geçmesin
  ctx.font = `${r * 1.9}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(thing.icon, s.x, s.y + r * 0.08);
}

/** Takım renginde yuvarlak; içinde kahraman. Şut çekerken kenarı beyaz olur, bu cihazın oyuncusunda sarı halka var.
 *  Gol atan sevinir: zıplar, döner veya büyüyüp küçülür; etrafına konfeti saçılır. */
function drawDisc(p, k, index) {
  const party = pitch.party?.who === index ? pitch.party : null, color = SAHA_COLORS[p.side];
  const s = toScreen(p.x, p.y);
  let r = p.r * k, spin = 0;
  if (party) {
    const t = 2.2 - party.t;
    if (party.style === 0) s.y -= Math.abs(Math.sin(t * 9)) * r * 0.9;
    if (party.style === 1) spin = t * 9;
    if (party.style === 2) r *= 1 + 0.35 * Math.abs(Math.sin(t * 6));
    if (Math.random() < 0.18) burst(s.x, s.y, PARTY[Math.floor(Math.random() * PARTY.length)]);
  }
  ctx.fillStyle = 'rgba(0,0,0,.2)';
  ctx.beginPath(); ctx.arc(s.x + r * 0.12, s.y + r * 0.16, r, 0, Math.PI * 2); ctx.fill();
  if (p.ctl === 'me') {
    ctx.strokeStyle = '#ffd21f'; ctx.lineWidth = Math.max(3, r * 0.16);
    ctx.beginPath(); ctx.arc(s.x, s.y, r * 1.3, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.save();
  ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
  ctx.fillStyle = color.fill; ctx.fill();
  ctx.clip();
  const happy = (pitch.scoredBy === p.side && pitch.pause > 0) || party;
  if (spin) { ctx.translate(s.x, s.y); ctx.rotate(spin); ctx.translate(-s.x, -s.y); }
  drawHero(ctx, p.hero, s.x, s.y + r * 0.12, r * 1.9, time + p.side * 7 + p.r, happy ? 'cheer' : 'happy');
  ctx.restore();
  ctx.strokeStyle = p.kicking > 0 ? '#fff' : INK; ctx.lineWidth = Math.max(3, r * 0.14);
  ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, Math.PI * 2); ctx.stroke();
  if (talkers.has(p.owner)) drawText('🎤', s.x, s.y - r * 1.9, Math.max(22, r * 1.3), '#fff');   // telsizde konuşuyor
}

const stickSize = () => Math.max(50, Math.min(W, H) * 0.12);
function drawStick() {
  if (!stick) return;
  const full = stickSize(), dx = stick.x - stick.x0, dy = stick.y - stick.y0;
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(stick.x0, stick.y0, full, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = '#ffd21f'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(stick.x0 + dx, stick.y0 + dy, full * 0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.globalAlpha = 1;
}

/** Skor herkesin kendi takımı solda olacak şekilde yazılır. */
function sahaHud() {
  const mine = pitch.mySide, [a, b] = [pitch.score[mine], pitch.score[1 - mine]];
  $('hearts').textContent = '⚽'.repeat(a);
  $('bar').style.width = `${(a / SAHA.goals) * 100}%`;
  $('count').textContent = `${SAHA_COLORS[mine].icon} ${a} - ${b} ${SAHA_COLORS[1 - mine].icon}`;
}

// ---------- AYAR EKRANI ----------
function openSahaSetup() {
  closeSahaNet();
  setState('menu');
  $('menu').hidden = true;
  $('sahaSetup').hidden = false;
  const prefs = sahaPrefs();
  for (const button of $('sahaTeams').children) button.classList.toggle('selected', +button.dataset.team === prefs.team);
  for (const button of $('sahaFields').children) button.classList.toggle('selected', button.dataset.field === prefs.field);
  for (const button of $('sahaThemes').children) button.classList.toggle('selected', button.dataset.theme === prefs.theme);
}

// ---------- KONTROLLER ----------
// İlk parmak joystick olur (dokunduğu yer merkezdir, parmak uzaklaşınca merkez peşinden gelir).
// İkinci parmakla ekrana dokunmak şut çeker.
function setupSaha() {
  const playing = () => state === 'play' && mode === 'saha';
  const at = (event) => ({ x: (event.clientX - view.x) / view.scale, y: (event.clientY - view.y) / view.scale });
  canvas.addEventListener('pointerdown', (event) => {
    if (!playing()) return;
    const p = at(event);
    if (!stick) stick = { id: event.pointerId, x0: p.x, y0: p.y, ...p };
    else { kickPress = 0.25; kickCount++; }
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!stick || event.pointerId !== stick.id) return;
    Object.assign(stick, at(event));
    const dx = stick.x - stick.x0, dy = stick.y - stick.y0, len = Math.hypot(dx, dy), full = stickSize();
    const keep = full * 0.6;   // merkez parmağın hemen arkasında kalır: geri çekince hemen döner
    if (len > keep) { stick.x0 = stick.x - (dx / len) * keep; stick.y0 = stick.y - (dy / len) * keep; }
  });
  for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, (event) => {
    if (stick && event.pointerId === stick.id) stick = null;
  });
  const hold = (id, down, up) => {
    const button = $(id);
    button.addEventListener('pointerdown', (event) => { event.preventDefault(); down(); });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(type, up);
    button.addEventListener('contextmenu', (event) => event.preventDefault());
  };
  hold('kick', () => { kickHeld = true; kickPress = 0.25; kickCount++; }, () => { kickHeld = false; });
  hold('pass', () => { passPress = 0.25; passCount++; }, () => {});
  const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'kick', KeyX: 'kick', KeyK: 'kick', KeyZ: 'pass', KeyC: 'pass', KeyL: 'pass' };
  window.addEventListener('keydown', (event) => {
    const key = KEYS[event.code];
    if (!key) return;
    if (key === 'kick' && !sahaKeys.kick && playing()) { kickPress = 0.25; kickCount++; }
    if (key === 'pass' && !sahaKeys.pass && playing()) { passPress = 0.25; passCount++; }
    sahaKeys[key] = true;
  });
  window.addEventListener('keyup', (event) => { if (KEYS[event.code]) sahaKeys[KEYS[event.code]] = false; });
  window.addEventListener('blur', () => { for (const key in sahaKeys) sahaKeys[key] = false; stick = null; kickHeld = false; });

  // Ayar ekranı
  $('playSaha').onclick = () => { SOUNDS.fruit(); openSahaSetup(); };
  for (const button of $('sahaTeams').children) button.onclick = () => { sahaPrefs().team = +button.dataset.team; store(); SOUNDS.fruit(); openSahaSetup(); };
  for (const button of $('sahaFields').children) button.onclick = () => { sahaPrefs().field = button.dataset.field; store(); SOUNDS.fruit(); openSahaSetup(); };
  $('sahaThemes').replaceChildren(...Object.entries(SAHA_THEMES).map(([key, theme]) => {
    const button = document.createElement('button');
    button.dataset.theme = key;
    button.textContent = theme.name;
    button.onclick = () => { sahaPrefs().theme = key; store(); SOUNDS.fruit(); openSahaSetup(); };
    return button;
  }));
  $('sahaPlay').onclick = () => { $('sahaSetup').hidden = true; play('saha'); };
  $('sahaMake').onclick = () => { SOUNDS.power(); sahaMakeRoom(); };
  $('sahaEnter').onclick = () => { SOUNDS.fruit(); onlineGame = 'saha'; openCode(); };
  $('sahaBack').onclick = () => { SOUNDS.fruit(); openMenu(); };
  $('sahaStart').onclick = () => { if (!$('sahaStart').disabled) sahaNetStart(); };
}
