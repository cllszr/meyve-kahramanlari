// ---------- ONLİNE MAÇ VE YARIŞ: iki cihaz oda koduyla buluşur, sonra birbirine bağlanır ----------
// Yarışta herkes kendi arabasını sürer ve yerini gönderir (dosyanın sonuna yakın: ONLİNE YARIŞ). Maçta:
// Odayı kuran (host, mavi) maçı yönetir ve sahanın durumunu saniyede 30 kez gönderir.
// Katılan (kırmızı) yalnızca nereye gittiğini ve zıpladığını gönderir, gelen durumu çizer.
// Karşıya ad, yazı veya fotoğraf gitmez: yalnızca kahramanın numarası ve sayılar. Gelen her sayı sınırlanır.
// Buluşturan servis: PeerJS (peerjs.min.js). Doğrudan bağlanamazlarsa: aktarma.js. İnternete yalnızca oda kurunca veya koda girince bağlanılır.
const ONLINE = {
  version: 3,          // mesajların biçimi değişirse artır: eski ve yeni sürüm birbiriyle oynayamaz
  field: [960, 540],   // iki cihazın ortak sahası; her ekrana sığacak kadar büyütülür
  rate: 1 / 30,        // durum kaç saniyede bir gönderilir
  relayRate: 1 / 20,   // yedek yolda daha seyrek gönderilir
  relayAfter: 2,       // doğrudan bağlantı bu kadar saniyede kurulamazsa yedek yol da denenir
  quiet: 10,           // bu kadar saniye ses gelmezse bağlantı kopmuş sayılır
  wait: 35,            // koda girince en çok kaç saniye beklenir
  icons: ['🍎', '🍌', '🍇', '🍓', '🚀', '⭐', '🌙', '🎈', '🐢', '🐱', '🐶', '🐟'],
  codeLength: 4,
};

// Bağlantı yokken null. host: odayı kuran mı, heroes: mavi ve kırmızının kahraman numarası, playing: maç başladı mı
let net = null;
const myPlayer = () => (net && !net.host ? rival : me);
const clampNumber = (value, low, high) => (Number.isFinite(value) ? Math.max(low, Math.min(high, value)) : low);
// Fotoğrafla eklenen kahramanlar karşı cihazda yoktur; orada ilk kahraman görünür.
const heroToSend = () => (save.hero < READY_COUNT ? save.hero : 0);
const heroFromNet = (n) => (Number.isInteger(n) && n >= 0 && n < READY_COUNT ? n : 0);

const carFromNet = (n) => (Number.isInteger(n) && CARS[n] ? n : 0);

// ---------- Oda ekranı ----------
let typed = [];
let onlineGame = 'match';   // odayı kuranın seçtiği oyun: match | race | saha. Koda giren, odanın oyununa katılır.
/** Online'dan çıkınca oyunun kendi ekranına dönülür (maçta MAÇ ekranı, yarışta araba seçimi, sahada saha ayarı). */
function openGameDoor(text = '') {
  closeNet();
  if (onlineGame === 'saha') openSahaSetup();
  else if (onlineGame === 'race') openPick('car');
  else openMatchSetup();
  if (text) toast(text);
}
function showOnline(step, text = '') {
  const racing = onlineGame === 'race';
  $('menu').hidden = $('pick').hidden = $('sahaSetup').hidden = $('matchSetup').hidden = true;
  $('online').hidden = false;
  $('onlineCode').hidden = step !== 'room' && step !== 'code';
  $('onlineKeys').hidden = step !== 'code';
  $('sahaSlots').hidden = $('sahaStart').hidden = true;   // saha odası (sahanet.js) kendisi açar
  if (onlineGame === 'saha') $('onlineTitle').textContent = { room: '🥅 Saha odası', code: '🔑 Oda kodu', busy: '🌍 Online saha' }[step];
  else $('onlineTitle').textContent = { room: '🏠 Odan', code: '🔑 Oda kodu', busy: racing ? '🌍 Online yarış' : '🌍 Online maç' }[step];
  $('onlineText').textContent = text;
}
function openMatchSetup() {
  closeNet();
  setState('menu');
  $('menu').hidden = true;
  $('matchSetup').hidden = false;
}
let raceNet = 'make';   // yarışta arabayı seçince: oda kur (make) veya kod gir (enter)

function showCode(code) {
  $('onlineCode').replaceChildren(...Array.from({ length: ONLINE.codeLength }, (_, i) => {
    const slot = document.createElement('span');
    slot.textContent = ONLINE.icons[code[i]] ?? '';
    return slot;
  }));
}
function openCode(text = 'Arkadaşının ekranındaki resimlere sırayla dokun!') {
  closeNet();
  typed = [];
  showCode(typed);
  showOnline('code', text);
}
function typeIcon(n) {
  if (typed.length >= ONLINE.codeLength) return;
  SOUNDS.fruit();
  typed.push(n);
  showCode(typed);
  if (typed.length === ONLINE.codeLength) (onlineGame === 'saha' ? sahaJoin : joinRoom)(typed);
}

// ---------- Bağlanma ----------
let peerScript;
function loadPeer() {
  peerScript ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'peerjs.min.js';
    script.onload = resolve;
    script.onerror = () => { peerScript = null; script.remove(); reject(); };
    document.head.append(script);
  });
  return peerScript;
}
const roomId = (code) => `meyve-kahramanlari-${code.join('-')}`;
const NO_INTERNET = 'Bağlanılamadı. İnterneti kontrol edip tekrar dene.';

// net.peer: buluşturan servis, net.pipes: denenen yollar, net.pipe: maçın oynandığı yol
function startNet(host) {
  closeNet();
  net = { host, game: onlineGame, heroes: [heroToSend(), heroToSend()], cars: [save.car, save.car].map(carFromNet), difficulty: save.difficulty, seed: 0, gone: [], playing: false, quiet: 0, sendIn: 0, events: [], foeTarget: 0, hopped: 0, pipes: [], pipe: null, tries: 0 };
  return net;
}

async function makeRoom() {
  const my = startNet(true);
  showOnline('busy', 'Oda kuruluyor...');
  try { await loadPeer(); } catch { if (net === my) openGameDoor(NO_INTERNET); return; }
  if (net === my) openRoom(my, 3);
}
const ROOM_TEXT = 'Bu resimleri arkadaşına söyle. Arkadaşın bekleniyor... ⏳';
function openRoom(my, tries) {
  const code = Array.from(crypto.getRandomValues(new Uint32Array(ONLINE.codeLength)), (n) => n % ONLINE.icons.length);
  const peer = my.peer = new Peer(roomId(code), PEER_OPTIONS);
  peer.on('open', () => {
    if (net !== my || my.ready) return;
    my.ready = true;
    showCode(code);
    showOnline('room', ROOM_TEXT);
  });
  peer.on('connection', (conn) => {
    if (net !== my || my.playing) return conn.on('open', () => conn.close());   // maça tek kişi girer
    tryPipes(my, conn, conn.metadata?.key);   // arkadaşı yeniden denerse son deneme geçerlidir
  });
  peer.on('error', (error) => {
    if (net !== my || my.playing || my.ready) return;   // oda açıldıysa aşağıda yeniden bağlanılır
    if (error.type === 'unavailable-id' && tries > 1) { peer.destroy(); openRoom(my, tries - 1); }
    else openGameDoor(NO_INTERNET);
  });
  // Servisle bağ koparsa oda görünmez olur: beklerken yeniden bağlan.
  peer.on('disconnected', () => setTimeout(() => {
    if (net === my && !my.playing && my.ready && !peer.destroyed && peer.disconnected) peer.reconnect();
  }, 700));
}
// Kodu göndermek için başka uygulamaya geçince tablet bağlantıyı uyutur; dönünce oda tazelenir.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && net?.host && net.ready && !net.playing && !net.pipes.length && !net.peer.disconnected) net.peer.disconnect();
});

async function joinRoom(code) {
  const my = startNet(false);
  showCode(code);
  showOnline('busy', 'Odaya giriliyor... ⏳');
  my.timer = setTimeout(() => { if (net === my && !my.playing) openCode('Odaya girilemedi. Kodu tekrar dene.'); }, ONLINE.wait * 1000);
  try { await loadPeer(); } catch { if (net === my) openCode(NO_INTERNET); return; }
  if (net !== my) return;
  knock(my, code);
}
/** Odanın kapısını çalar. Servis "oda yok" cevabını her zaman vermez; odadan 4 saniye ses gelmezse de yok sayılır. */
function knock(my, code) {
  const peer = my.peer = new Peer(PEER_OPTIONS);
  const current = () => net === my && my.peer === peer && !my.playing;
  peer.on('open', () => {
    if (!current() || my.pipes.length) return;
    const key = randomKey();
    const conn = peer.connect(roomId(code), { reliable: true, serialization: 'json', metadata: { key } });
    tryPipes(my, conn, key);
    setTimeout(() => { if (current() && !my.pipe && !conn.peerConnection?.remoteDescription) noRoom(); }, 4000);
  });
  const noRoom = () => {
    // Odayı kuran o an başka uygulamada olabilir: bir kez daha dene.
    closePipes(my);
    peer.destroy();
    if (++my.tries < 2) setTimeout(() => { if (current()) knock(my, code); }, 1200);
    else openCode('Bu kodla bir oda yok. Kodu kontrol et, oda ekranı da açık kalsın!');
  };
  peer.on('error', (error) => {
    if (!current()) return;
    if (error.type === 'peer-unavailable') noRoom();
    else if (!my.pipes.length) openCode(NO_INTERNET);
  });
}

// ---------- Yollar ----------
// Önce doğrudan bağlantı denenir. Birkaç saniyede kurulamazsa aktarma servisleri de denenir (aktarma.js).
// Katılan, açılan her yoldan "hi" der. Odayı kuran ilk duyduğu yoldan maçı başlatır, diğerleri kapanır.
const PEER_OPTIONS = { debug: 0, config: { iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }] } };

function closePipes(my, except = null) {
  clearTimeout(my.relayTimer);
  clearInterval(my.hiTimer);
  const old = my.pipes.filter((pipe) => pipe !== except);
  my.pipes = except ? [except] : [];
  for (const pipe of old) pipe.close();
}

function tryPipes(my, conn, key) {
  closePipes(my);
  const handlers = (pipe) => ({
    open: () => {},
    data: (data) => {
      if (net !== my || !my.pipes.includes(pipe()) || !data || typeof data !== 'object') return;
      if (!my.pipe) {
        if (data.t !== (my.host ? 'hi' : 'start')) return;
        my.pipe = pipe();
        closePipes(my, my.pipe);
      }
      my.quiet = 0;
      netReceive(data);
    },
    close: () => {
      if (net !== my || !my.pipes.includes(pipe())) return;
      if (pipe() === my.pipe) netLost();
      else my.pipes = my.pipes.filter((other) => other !== pipe());
    },
  });

  const on = handlers(() => direct);
  const direct = { isOpen: () => conn.open, waiting: () => conn.dataChannel?.bufferedAmount ?? 0, send: (data) => conn.send(data), close: () => conn.close() };
  my.pipes.push(direct);
  conn.on('data', on.data);
  conn.on('close', on.close);
  conn.on('error', on.close);

  if (typeof key === 'string' && /^[0-9a-f]{32}$/.test(key)) my.relayTimer = setTimeout(() => {
    if (net !== my || my.pipe) return;
    if (!my.host) $('onlineText').textContent = 'Neredeyse tamam, bağlanıyor... ⏳';
    my.backupAt = Date.now() + 3000;
    RELAYS.forEach((url, n) => {
      const relay = openRelay(url, key, my.host, handlers(() => relay));
      relay.backup = n > 0;   // ikinci servis yavaş: yalnızca ilki açılmazsa kullanılır
      my.pipes.push(relay);
    });
  }, ONLINE.relayAfter * 1000);

  if (!my.host) my.hiTimer = setInterval(() => {
    if (net !== my || my.pipe) return;
    const pipe = my.pipes.find((one) => one.isOpen() && (!one.backup || Date.now() > my.backupAt));   // sıra: doğrudan, birinci servis, ikinci servis
    if (pipe) pipe.send({ t: 'hi', v: ONLINE.version, hero: my.heroes[1], car: my.cars[1] });
  }, 400);
}

function netSend(data) {
  if (net?.pipe?.isOpen()) net.pipe.send(data);
}

function closeNet() {
  if (!net) return;
  const old = net;
  netSend({ t: 'bye' });
  net = null;
  clearTimeout(old.timer);
  setTimeout(() => { closePipes(old); old.peer?.destroy(); }, old.pipe ? 300 : 0);   // "bye" yola çıksın
  if (old.playing) resize();   // kendi ekran boyuna dön
  forgetVoices();
  updateVoice();
}

function netLost(title = 'Bağlantı koptu 🔌') {
  const { playing, host } = net;
  closeNet();
  if (!playing) return host ? openGameDoor('Bağlantı koptu. Yeni bir oda kur!') : openCode('Bağlantı koptu. Kodu tekrar dene.');
  showMessage({ title, text: 'İstersen yeniden oda kurup devam edebilirsiniz!', button: '👫 YENİ ODA', hero: currentHero(), action: () => openGameDoor() });
}

// Maç dururken de karşı tarafa "buradayım" der ve sessizliği ölçer.
setInterval(() => {
  if (!net?.pipe) return;
  netSend({ t: 'ping' });
  if (++net.quiet > ONLINE.quiet) netLost();
}, 1000);

// ---------- Maçın yönetimi ----------
function netStart(nextLevel) {   // yalnızca odayı kuran çağırır
  net.seed = crypto.getRandomValues(new Uint32Array(1))[0];
  netSend({ t: 'start', level: nextLevel, hero: net.heroes[0], game: net.game, cars: net.cars, difficulty: net.difficulty, seed: net.seed });
  beginOnline(nextLevel);
}
function beginOnline(nextLevel) {
  clearTimeout(net.timer);
  if (!net.playing && !net.peer.disconnected) net.peer.disconnect();   // oda artık görünmesin
  net.playing = true;
  net.events = [];
  net.gone = [];
  mode = net.game;
  duo = mode === 'match';
  if (mode === 'race') time = 0;   // rüzgâr ve variller iki cihazda aynı olsun
  level = nextLevel;
  resize();
  SOUNDS.power();
  startLevel();
  if (duo) {
    targetX = myPlayer().x;
    net.foeTarget = me.x;
  }
  if (document.hidden) pause();
}
function netRematch() {
  if (net.host) return netStart(level + 1);
  netSend({ t: 'again' });
  $('msgText').textContent = 'Rövanş istendi, arkadaşın bekleniyor... ⏳';
}
function netResume() {
  netSend({ t: 'go' });
  setState('play');
}

function netReceive(data) {
  if (data.t === 'bye') return netLost('Arkadaşın çıktı 👋');
  if (net.host && data.t === 'hi' && !net.playing) {
    if (data.v !== ONLINE.version) return openGameDoor('Oyunun sürümleri farklı. İki cihazda da sayfayı yenileyin.');
    net.heroes[1] = heroFromNet(data.hero);
    net.cars[1] = carFromNet(data.car);
    if (net.cars[1] === net.cars[0]) net.cars[1] = (net.cars[0] + 1) % CARS.length;   // arabalar karışmasın
    netStart(1);
  }
  if (!net.host && data.t === 'start') {
    net.heroes[0] = heroFromNet(data.hero);
    net.game = data.game === 'race' ? 'race' : 'match';
    net.cars = [0, 1].map((n) => carFromNet(data.cars?.[n]));
    net.difficulty = DIFFICULTIES[data.difficulty] ? data.difficulty : 1;
    net.seed = clampNumber(data.seed, 0, 4294967295);
    beginOnline(Math.round(clampNumber(data.level, 1, 999)));
  }
  if (!net.playing) return;
  if (data.t === 'voice') return hearVoice(data);
  if (data.t === 'pause') pause(true);
  if (data.t === 'go' && state === 'pause') {
    if (document.hidden) netSend({ t: 'pause' });   // ekranı kapalı olan henüz hazır değil
    else setState('play');
  }
  if (mode === 'race') return receiveRace(data);
  if (net.host) {
    if (data.t === 'move') rival.targetX = clampNumber(data.x, 0, W);
    if (data.t === 'hop' && state === 'play' && kickoffIn <= 0) hop(rival);
    if (data.t === 'again' && state === 'message') netStart(level + 1);
  } else {
    if (data.t === 'state' && state === 'play') readState(data);
    if (data.t === 'end' && state === 'play') finishDuo();
  }
}

// ---------- Sahanın durumu ----------
const PLAYER_TIMERS = ['shotIn', 'stun', 'slow', 'giant', 'wall', 'bolt'];
const round = (n) => Math.round((n ?? 0) * 100) / 100;

function netTick(dt) {
  if (!net?.playing || state !== 'play') return;
  net.sendIn -= dt;
  if (net.sendIn > 0) return;
  net.sendIn = net.pipe.relay ? ONLINE.relayRate : ONLINE.rate;
  if (mode === 'race') sendCars();
  else if (net.host) sendState();
  else netSend({ t: 'move', x: round(targetX) });
}

function sendState() {
  if (net.pipe.waiting() > 20000) return;   // yavaş internette eski durumlar birikmesin
  const player = (p, goal) => [p.x, goal, p.air, p.speed, ...PLAYER_TIMERS.map((timer) => p[timer])].map(round);
  netSend({
    t: 'state',
    ball: [ball.x, ball.y, ball.vx, ball.vy, ball.spin].map(round),
    me: player(me, targetX),
    rival: player(rival, rival.targetX),
    boxes: boxes.map((box) => [Object.keys(MATCH_POWERS).indexOf(box.kind), round(box.x), round(box.up), round(box.left)]),
    game: [myGoals, rivalGoals, round(kickoffIn), round(time)],
    events: net.events,
  });
  net.events = [];
}
/** Maç bitince son skor ve "bitti" haberi gider. */
function netFinish() {
  if (!net?.host) return;
  sendState();
  netSend({ t: 'end' });
}

/** Gelen durum: küçük farklar yumuşatılır, büyük farklarda doğrudan yerine konur. */
function readState(data) {
  const list = (value) => (Array.isArray(value) ? value : []);
  const u = unit(), far = 5000;
  const near = (now, next) => (Math.abs(next - now) > u ? next : now + (next - now) * 0.35);
  const [mine, theirs, waiting, clock] = list(data.game);
  const oldWait = kickoffIn;
  myGoals = Math.round(clampNumber(mine, 0, MATCH.goals));
  rivalGoals = Math.round(clampNumber(theirs, 0, MATCH.goals));
  kickoffIn = clampNumber(waiting, 0, 3);
  time = clampNumber(clock, 0, 1e7);
  const fresh = kickoffIn > oldWait + 0.3;   // golden sonra herkes yerine döner

  const b = list(data.ball);
  const bx = clampNumber(b[0], 0, W), by = clampNumber(b[1], 0, H);
  ball.x = fresh ? bx : near(ball.x, bx);
  ball.y = fresh ? by : near(ball.y, by);
  ball.vx = clampNumber(b[2], -far, far);
  ball.vy = clampNumber(b[3], -far, far);
  ball.spin = clampNumber(b[4], -1e6, 1e6);

  for (const [player, raw] of [[me, data.me], [rival, data.rival]]) {
    const p = list(raw), x = clampNumber(p[0], 0, W);
    player.x = fresh ? x : near(player.x, x);
    if (player === me) net.foeTarget = clampNumber(p[1], 0, W);
    // Kendi zıplaman beklemeden görünür; haberi karşıya varana kadar eski durum onu bozmaz.
    if (player === me || fresh || net.hopped <= 0) {
      player.air = clampNumber(p[2], 0, H);
      player.speed = clampNumber(p[3], -far, far);
    }
    PLAYER_TIMERS.forEach((timer, i) => { player[timer] = clampNumber(p[4 + i], 0, 20); });
  }
  if (fresh) targetX = rival.x;

  const kinds = Object.keys(MATCH_POWERS);
  boxes = list(data.boxes).slice(0, 4).filter((box) => Array.isArray(box) && kinds[box[0]])
    .map(([kind, x, up, left]) => ({ kind: kinds[kind], x: clampNumber(x, 0, W), up: clampNumber(up, 0, 3), left: clampNumber(left, 0, BOXES.life) }));
  for (const event of list(data.events).slice(0, 20)) {
    if (Array.isArray(event) && Object.hasOwn(MATCH_EVENTS, event[0])) MATCH_EVENTS[event[0]](event[1], event[2], event[3]);
  }
  updateHud();
}

/** Katılan cihaz: iki durum arasında oyuncuları ve topu kendi hesabıyla yürütür, görüntü akıcı olur. */
function updateGuest(dt) {
  const u = unit(), speed = MATCH.playerSpeed * u;
  net.hopped = Math.max(0, net.hopped - dt);
  if (keys.left || keys.a) targetX -= speed * dt;
  if (keys.right || keys.d) targetX += speed * dt;
  targetX = Math.max(W / 2 + u * 0.4, Math.min(W, targetX));
  movePlayer(rival, targetX, speed, dt);
  movePlayer(me, net.foeTarget, speed, dt);
  if (kickoffIn > 0) {
    kickoffIn -= dt;
    return;
  }
  for (const player of [me, rival]) for (const timer of PLAYER_TIMERS) player[timer] = Math.max(0, player[timer] - dt);
  for (let i = 0; i < 3; i++) moveBall(dt / 3);
}

// ---------- ONLİNE YARIŞ ----------
const CAR_PARTS = ['x', 'aim', 'pos', 'speed', 'side', 'spin', 'turbo'];
function sendCars() {
  if (net.pipe.waiting() > 20000) return;
  const pack = (car) => CAR_PARTS.map((part) => round(car[part]));
  netSend({ t: 'cars', car: pack(racer), bots: net.host ? racers.slice(2).map(pack) : [], gone: net.gone });
  net.gone = [];
}

function receiveRace(data) {
  const friend = friendCar();
  if (data.t === 'cars' && state === 'play') {
    readCar(friend, data.car);
    if (!net.host && Array.isArray(data.bots)) racers.slice(2).forEach((car, i) => readCar(car, data.bots[i]));
    // Arkadaşının çarptığı koniler ve aldığı turbolar burada da kaybolur.
    if (Array.isArray(data.gone)) for (const thing of track) {
      if (!data.gone.includes(thing.id) || thing.gone) continue;
      thing.gone = true;
      if (roadY(thing.pos) > 0 && roadY(thing.pos) < H) burst(roadX(thing.x), roadY(thing.pos), '#ff8a1f');
    }
  }
  if (data.t === 'finish') friend.done = clampNumber(data.time, 0.01, 1e4);
  if (net.host && data.t === 'again' && state === 'message') netStart(level + 1);
  if (!net.host && data.t === 'result' && (state === 'play' || state === 'pause') && Array.isArray(data.order)) showRaceResult(data.order);
}
function readCar(car, raw) {
  if (!Array.isArray(raw)) return;
  const edge = RACE.road, [x, aim, pos, speed, side, spin, turbo] = raw;
  const near = (now, next, far) => (Math.abs(next - now) > far ? next : now + (next - now) * 0.35);
  car.x = near(car.x, clampNumber(x, -edge, edge), 2);
  car.aim = clampNumber(aim, -edge, edge);
  car.pos = near(car.pos, clampNumber(pos, 0, trackLength + 60), 5);
  car.speed = clampNumber(speed, 0, 40);
  car.side = clampNumber(side, -20, 20);
  car.spin = clampNumber(spin, 0, 2);
  car.turbo = clampNumber(turbo, 0, 5);
}

/** Herkes bitişi kendi saatiyle söyler; sıralamayı odayı kuran yapar. Geride kalan en çok 15 saniye beklenir. */
function checkOnlineFinish() {
  for (const car of racers) {
    if (!ownCar(car) || car.done || car.pos < trackLength) continue;
    car.done = raceTime;
    if (car !== racer) continue;
    netSend({ t: 'finish', time: round(raceTime) });
    SOUNDS.win();
    cheer(null, 3);
  }
  if (!net.host) return;
  const times = racers.slice(0, 2).map((car) => car.done).filter(Boolean);
  if (times.length < 2 && !(times.length && raceTime > times[0] + 15)) return;
  const score = (car) => car.done || 1e6 - car.pos;
  const order = racers.map((_, i) => i).sort((a, b) => score(racers[a]) - score(racers[b]));
  netSend({ t: 'result', order });
  showRaceResult(order);
}
/** Rekor ve açılan kahramanlar değişmez; rövanş sıradaki bölümde oynanır. */
function showRaceResult(order) {
  const mine = order.indexOf(net.host ? 0 : 1) + 1, theirs = order.indexOf(net.host ? 1 : 0) + 1;
  if (!mine || !theirs) return;
  const won = mine < theirs;
  for (let i = 0; i < 12; i++) burst(Math.random() * W, Math.random() * H * 0.6, PARTY[i % PARTY.length]);
  showMessage({
    title: won ? 'Kazandın! 🏆' : 'Harika yarıştı! 💪',
    text: `Sen ${mine}., arkadaşın ${theirs}. oldu! 🎤 ile konuşabilirsiniz.`,
    button: '🔄 RÖVANŞ',
    hero: currentHero(),
    mood: 'cheer',
    stars: addStars(REWARDS.duo),
    action: netRematch,
  });
}

// ---------- Düğmeler (game.js açılırken çağırır) ----------
function setupOnline() {
  // Her oyunun kendi ekranında online düğmeleri var: MAÇ ekranı, yarışta araba seçimi, saha ayarı (saha.js).
  $('playMatch').onclick = () => { SOUNDS.fruit(); openMatchSetup(); };
  $('matchSolo').onclick = () => { $('matchSetup').hidden = true; play('match'); };
  $('matchDuo').onclick = () => { SOUNDS.fruit(); openPick(0); };
  $('matchMake').onclick = () => { SOUNDS.power(); onlineGame = 'match'; makeRoom(); };
  $('matchEnter').onclick = () => { SOUNDS.fruit(); onlineGame = 'match'; openCode(); };
  $('matchBack').onclick = () => { SOUNDS.fruit(); openMenu(); };
  // Yarış: önce araba seçilir, sonra oda kurulur veya kod girilir.
  $('raceMake').onclick = () => { SOUNDS.fruit(); raceNet = 'make'; openPick('netcar'); };
  $('raceEnter').onclick = () => { SOUNDS.fruit(); raceNet = 'enter'; openPick('netcar'); };
  $('onlineBack').onclick = () => { SOUNDS.fruit(); openGameDoor(); };
  $('onlineKeys').replaceChildren(...ONLINE.icons.map((icon, n) => {
    const button = document.createElement('button');
    button.textContent = icon;
    button.onclick = () => typeIcon(n);
    return button;
  }));
  const erase = document.createElement('button');
  erase.textContent = '⬅ Sil';
  erase.className = 'erase';
  erase.onclick = () => { typed.pop(); showCode(typed); };
  $('onlineKeys').append(erase);
  window.addEventListener('pagehide', closeNet);
}
