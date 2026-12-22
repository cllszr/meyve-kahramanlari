// ---------- ONLİNE SAHA: 4 kişiye kadar, oda koduyla ----------
// Odayı kuran (host) maçı yönetir: fiziği hesaplar, bilgisayar oyuncularını oynatır, sahanın durumunu herkese gönderir.
// Katılanlar yalnızca joystick yönünü ve ŞUT/PAS basışlarını gönderir; kendi oyuncularını beklemeden yürütür,
// gelen durumla düzeltir. Her katılanla ayrı bir bağlantı vardır (önce doğrudan, olmazsa aktarma.js).
// Karşıya ad, yazı veya fotoğraf gitmez: yalnızca kahramanın numarası, sayılar ve telsizin sesi (telsiz.js). Gelen her sayı sınırlanır.
// Oda kodu ekranı ve bağlantı ayarları online.js ile ortaktır (ONLINE, PEER_OPTIONS, showCode, showOnline).
const SAHANET = {
  version: 6,          // mesajların biçimi değişirse artır
  max: 4,              // odadaki en çok kişi
  rate: 1 / 30,        // durum kaç saniyede bir gönderilir
  relayRate: 1 / 20,   // yedek yolda daha seyrek
};

// host: odayı kuran mı, slots: odadakiler [{ side, hero, link }] (çıkanın yeri null), you: bu cihazın yeri,
// lineup: sahadaki oyuncular [takım, kahraman, yer (-1: bilgisayar)], links: bağlantılar (katılanda tek)
let sahaNet = null;
const sahaRoomId = (code) => `meyve-saha-${code.join('-')}`;
const sahaHumans = (side) => sahaNet.slots.filter((slot) => slot && slot.side === side).length;

function sahaStartNet(host) {
  closeSahaNet();
  closeNet();
  onlineGame = 'saha';
  sahaNet = { host, links: [], slots: [], you: 0, field: sahaPrefs().field, theme: sahaPrefs().theme, difficulty: save.difficulty, lineup: [], playing: false, peer: null, tries: 0 };
  return sahaNet;
}

function closeSahaNet() {
  if (!sahaNet) return;
  const old = sahaNet;
  sahaNet = null;
  forgetVoices();
  updateVoice();
  clearTimeout(old.timer);
  for (const link of old.links) {
    sahaSend(link, { t: 'bye' });
    clearTimeout(link.relayTimer);
    clearInterval(link.hiTimer);
  }
  setTimeout(() => { for (const link of old.links) closeLinkPipes(link); old.peer?.destroy(); }, 300);   // "bye" yola çıksın
}

/** Bağlantı koptu: oyundaysa mesaj, değilse ayar ekranı. */
function sahaLost(title) {
  const inGame = mode === 'saha' && state !== 'menu';
  closeSahaNet();
  if (!inGame) { openSahaSetup(); return toast(title); }
  showMessage({ title, text: 'İstersen yeni bir oda kurup devam edebilirsiniz!', button: '🥅 SAHA', hero: currentHero(), action: openSahaSetup });
}

// ---------- Oda kurma ve odaya girme ----------
async function sahaMakeRoom() {
  const my = sahaStartNet(true);
  my.slots = [{ side: 0, hero: heroToSend(), link: null }];
  $('sahaSetup').hidden = true;
  showOnline('busy', 'Oda kuruluyor...');
  try { await loadPeer(); } catch { if (sahaNet === my) sahaLost(NO_INTERNET); return; }
  if (sahaNet === my) sahaOpenRoom(my, 3);
}
function sahaOpenRoom(my, tries) {
  const code = Array.from(crypto.getRandomValues(new Uint32Array(ONLINE.codeLength)), (n) => n % ONLINE.icons.length);
  const peer = my.peer = new Peer(sahaRoomId(code), PEER_OPTIONS);
  peer.on('open', () => {
    if (sahaNet !== my || my.ready) return;
    my.ready = true;
    my.code = code;
    showLobby();
  });
  peer.on('connection', (conn) => {
    if (sahaNet !== my) return;
    makeLink(my, conn, conn.metadata?.key);
  });
  peer.on('error', (error) => {
    if (sahaNet !== my || my.ready) return;   // oda açıldıysa aşağıda yeniden bağlanılır
    if (error.type === 'unavailable-id' && tries > 1) { peer.destroy(); sahaOpenRoom(my, tries - 1); }
    else sahaLost(NO_INTERNET);
  });
  // Servisle bağ koparsa oda görünmez olur: yeniden bağlan.
  peer.on('disconnected', () => setTimeout(() => {
    if (sahaNet === my && !peer.destroyed && peer.disconnected) peer.reconnect();
  }, 700));
}
document.addEventListener('visibilitychange', () => {
  // Kodu göndermek için başka uygulamaya geçince tablet bağlantıyı uyutur; dönünce oda tazelenir.
  if (!document.hidden && sahaNet?.host && sahaNet.ready && !sahaNet.playing && !sahaNet.peer.disconnected) sahaNet.peer.disconnect();
});

async function sahaJoin(code) {
  const my = sahaStartNet(false);
  showCode(code);
  showOnline('busy', 'Odaya giriliyor... ⏳');
  my.timer = setTimeout(() => { if (sahaNet === my && !my.inRoom) openCode('Odaya girilemedi. Kodu tekrar dene.'); }, ONLINE.wait * 1000);
  try { await loadPeer(); } catch { if (sahaNet === my) openCode(NO_INTERNET); return; }
  if (sahaNet === my) sahaKnock(my, code);
}
/** Odanın kapısını çalar; oda yoksa bir kez daha dener (online.js: knock ile aynı). */
function sahaKnock(my, code) {
  const peer = my.peer = new Peer(PEER_OPTIONS);
  const current = () => sahaNet === my && my.peer === peer && !my.inRoom;
  const noRoom = () => {
    for (const link of my.links) closeLinkPipes(link);
    my.links = [];
    peer.destroy();
    if (++my.tries < 2) setTimeout(() => { if (current()) sahaKnock(my, code); }, 1200);
    else openCode('Bu kodla bir saha odası yok. Kodu kontrol et, oda ekranı da açık kalsın!');
  };
  peer.on('open', () => {
    if (!current() || my.links.length) return;
    const key = randomKey();
    const conn = peer.connect(sahaRoomId(code), { reliable: true, serialization: 'json', metadata: { key } });
    makeLink(my, conn, key);
    setTimeout(() => { if (current() && !my.links[0]?.pipe && !conn.peerConnection?.remoteDescription) noRoom(); }, 4000);
  });
  peer.on('error', (error) => {
    if (!current()) return;
    if (error.type === 'peer-unavailable') noRoom();
    else if (!my.links.length) openCode(NO_INTERNET);
  });
}

// ---------- Bağlantılar: her arkadaşla ayrı ----------
function closeLinkPipes(link, except = null) {
  clearTimeout(link.relayTimer);
  clearInterval(link.hiTimer);
  const old = link.pipes.filter((pipe) => pipe !== except);
  link.pipes = except ? [except] : [];
  for (const pipe of old) pipe.close();
}

function makeLink(my, conn, key) {
  const link = { pipes: [], pipe: null, quiet: 0, slot: -1, sendIn: 0, events: [], kp: null, pp: null };
  my.links.push(link);
  const handlers = (pipe) => ({
    open: () => {},
    data: (data) => {
      if (sahaNet !== my || !link.pipes.includes(pipe()) || !data || typeof data !== 'object') return;
      if (!link.pipe) {
        if (my.host ? data.t !== 'hi' : data.t !== 'room' && data.t !== 'full') return;
        link.pipe = pipe();
        closeLinkPipes(link, link.pipe);
      }
      link.quiet = 0;
      if (my.host) hostReceive(link, data);
      else guestReceive(data);
    },
    close: () => {
      if (sahaNet !== my || !link.pipes.includes(pipe())) return;
      if (pipe() === link.pipe) linkLost(link);
      else link.pipes = link.pipes.filter((other) => other !== pipe());
    },
  });
  const on = handlers(() => direct);
  const direct = { isOpen: () => conn.open, waiting: () => conn.dataChannel?.bufferedAmount ?? 0, send: (data) => conn.send(data), close: () => conn.close() };
  link.pipes.push(direct);
  conn.on('data', on.data);
  conn.on('close', on.close);
  conn.on('error', on.close);

  if (typeof key === 'string' && /^[0-9a-f]{32}$/.test(key)) link.relayTimer = setTimeout(() => {
    if (sahaNet !== my || link.pipe) return;
    if (!my.host) $('onlineText').textContent = 'Neredeyse tamam, bağlanıyor... ⏳';
    link.backupAt = Date.now() + 3000;
    RELAYS.forEach((url, n) => {
      const relay = openRelay(url, key, my.host, handlers(() => relay));
      relay.backup = n > 0;   // ikinci servis yavaş: yalnızca ilki açılmazsa kullanılır
      link.pipes.push(relay);
    });
  }, ONLINE.relayAfter * 1000);

  if (!my.host) link.hiTimer = setInterval(() => {
    if (sahaNet !== my || link.pipe) return;
    const pipe = link.pipes.find((one) => one.isOpen() && (!one.backup || Date.now() > link.backupAt));
    if (pipe) pipe.send({ t: 'hi', v: SAHANET.version, hero: heroToSend() });
  }, 400);
  return link;
}

function sahaSend(link, data) {
  if (link.pipe?.isOpen()) link.pipe.send(data);
}

/** Bir arkadaş çıktı: odadaysa yeri boşalır, maçtaysa yerine bilgisayar oynar. Odayı kuran çıkarsa oda kapanır. */
function linkLost(link) {
  const my = sahaNet;
  if (!my.host) return sahaLost('Oda kapandı 🔌');
  my.links = my.links.filter((other) => other !== link);
  closeLinkPipes(link);
  if (link.slot < 0) return;
  my.slots[link.slot] = null;
  if (my.playing && pitch) {
    const player = pitch.players.find((p) => p.owner === link.slot);
    if (player) player.ctl = 'bot';
    if (state === 'play') sparks.push({ x: W / 2, y: H * 0.45, vx: 0, vy: -10, life: 2.5, text: 'Bir arkadaş çıktı, yerine bilgisayar oynuyor' });
  }
  if (!my.playing) showLobby();
}

// Herkese "buradayım" denir; sesi kesilen bağlantı kopmuş sayılır.
setInterval(() => {
  if (!sahaNet) return;
  for (const link of [...sahaNet.links]) {
    if (!link.pipe) continue;
    sahaSend(link, { t: 'ping' });
    if (++link.quiet > ONLINE.quiet) linkLost(link);
    if (!sahaNet) return;
  }
}, 1000);

// ---------- Mesajlar ----------
function hostReceive(link, data) {
  const my = sahaNet;
  if (data.t === 'bye') return linkLost(link);
  if (data.t === 'hi') {
    if (link.slot >= 0) return sendRoom(link);   // ilk cevap yolda kaybolduysa
    const humans = my.slots.filter(Boolean).length;
    if (data.v !== SAHANET.version) return sahaSend(link, { t: 'full', why: 'version' });
    if (my.playing || humans >= SAHANET.max) return sahaSend(link, { t: 'full' });
    const side = sahaHumans(1) < sahaHumans(0) ? 1 : sahaHumans(0) < sahaHumans(1) ? 0 : 1;
    link.slot = my.slots.length;
    my.slots.push({ side, hero: heroFromNet(data.hero), link });
    SOUNDS.fruit();
    return showLobby();
  }
  if (link.slot < 0) return;
  if (data.t === 'voice' && my.playing && goodVoice(data)) {   // telsiz: diğerlerine de ilet
    const { id, n, of, data: text } = data;
    for (const other of my.links) if (other !== link && other.slot >= 0) sahaSend(other, { t: 'voice', id, n, of, data: text, from: link.slot });
    return hearVoice(data, link.slot);
  }
  if (data.t === 'side' && !my.playing) return switchSide(link.slot);
  if (data.t === 'in' && my.playing && pitch) {
    const player = pitch.players.find((p) => p.owner === link.slot && p.ctl === 'remote');
    if (!player) return;
    const d = Array.isArray(data.d) ? data.d : [];
    let x = clampNumber(d[0], -1, 1), y = clampNumber(d[1], -1, 1);
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    player.input = { x, y };
    player.held = data.k === 1;
    // Basışlar sayaçla gelir: kaybolan bir mesaj basışı yutmaz.
    const kp = clampNumber(data.kp, 0, 1e9), pp = clampNumber(data.pp, 0, 1e9);
    if (link.kp !== null && kp > link.kp) player.kickIn = 0.25;
    if (link.pp !== null && pp > link.pp) player.passIn = 0.25;
    link.kp = kp;
    link.pp = pp;
  }
}

function guestReceive(data) {
  const my = sahaNet;
  if (data.t === 'bye') return sahaLost('Oda kapandı 🔌');
  if (data.t === 'full') {
    closeSahaNet();
    return openCode(data.why === 'version' ? 'Oyunun sürümleri farklı. Herkes sayfayı yenilesin.' : 'Oda dolu ya da maç başlamış.');
  }
  if (data.t === 'room') {
    my.inRoom = true;
    clearTimeout(my.timer);
    my.you = Math.round(clampNumber(data.you, 0, SAHANET.max - 1));
    my.field = SAHA.fields[data.field] ? data.field : 'kucuk';
    my.theme = SAHA_THEMES[data.theme] ? data.theme : 'normal';
    my.slots = (Array.isArray(data.slots) ? data.slots : []).slice(0, 8)
      .map((slot) => (Array.isArray(slot) ? { side: slot[0] === 1 ? 1 : 0, hero: heroFromNet(slot[1]) } : null));
    if (!my.playing) showLobby();
    return;
  }
  if (data.t === 'start' && my.inRoom) {
    my.field = SAHA.fields[data.field] ? data.field : 'kucuk';
    my.theme = SAHA_THEMES[data.theme] ? data.theme : 'normal';
    my.difficulty = DIFFICULTIES[data.difficulty] ? data.difficulty : 1;
    my.lineup = (Array.isArray(data.lineup) ? data.lineup : []).slice(0, 6).filter(Array.isArray)
      .map(([side, hero, owner]) => [side === 1 ? 1 : 0, heroFromNet(hero), Number.isInteger(owner) && owner >= 0 && owner < 8 ? owner : -1]);
    return beginSaha();
  }
  if (!my.playing || !pitch) return;
  if (data.t === 'voice') return hearVoice(data, Number.isInteger(data.from) && data.from > 0 && data.from < 8 ? data.from : 0);
  if (data.t === 's') readSahaState(data);
  if (data.t === 'end' && (state === 'play' || state === 'pause')) {
    const sc = Array.isArray(data.sc) ? data.sc : [];
    pitch.score = [0, 1].map((i) => Math.round(clampNumber(sc[i], 0, 99)));
    showSahaResult();
  }
}

// ---------- Oda ekranı: kim hangi takımda ----------
function showLobby() {
  const my = sahaNet;
  if (!my) return;
  if (my.host) for (const link of my.links) sendRoom(link);
  if (my.host) showCode(my.code);
  const humans = my.slots.filter(Boolean).length;
  const field = `${SAHA.fields[my.field].name}, ${SAHA_THEMES[my.theme].name}`;
  showOnline('room', my.host
    ? (humans < 2 ? `Arkadaşların bu resimleri girsin (4 kişiye kadar). ${field} ⏳` : `${humans} kişi hazır! ${field}. Kendi kartına dokunursan takım değiştirirsin.`)
    : `Oda sahibi başlatınca maç başlar ⏳ ${field}. Kendi kartına dokunursan takım değiştirirsin.`);
  const box = $('sahaSlots');
  box.hidden = false;
  box.replaceChildren(...[0, 1].map((side) => {
    const column = document.createElement('div');
    column.className = side ? 'red' : 'blue';
    const members = my.slots.map((slot, i) => ({ slot, i })).filter(({ slot }) => slot && slot.side === side);
    for (let n = 0; n < 2; n++) {
      const member = members[n], card = document.createElement('button');
      if (member) {
        const picture = document.createElement('canvas');
        paintHero(picture, HEROES[member.slot.hero] ?? HEROES[0], 32);
        const label = document.createElement('b');
        label.textContent = member.i === my.you ? 'SEN' : member.i === 0 ? 'Oda sahibi' : `Oyuncu ${member.i + 1}`;
        card.append(picture, label);
        if (member.i === my.you) {
          card.classList.add('mine');
          card.onclick = () => { SOUNDS.fruit(); if (my.host) switchSide(0); else sahaSend(my.links[0], { t: 'side' }); };
        }
      } else {
        card.className = 'empty';
        card.textContent = n === 0 || members.length ? '🤖 Bilgisayar' : '—';
      }
      column.append(card);
    }
    return column;
  }));
  $('sahaStart').hidden = !my.host;
  $('sahaStart').disabled = humans < 2;
}
function sendRoom(link) {
  const my = sahaNet;
  sahaSend(link, { t: 'room', you: link.slot, field: my.field, theme: my.theme, slots: my.slots.map((slot) => (slot ? [slot.side, slot.hero] : null)) });
}
function switchSide(i) {
  const slot = sahaNet.slots[i];
  if (!slot || sahaHumans(1 - slot.side) >= 2) return;
  slot.side = 1 - slot.side;
  showLobby();
}

// ---------- Maç ----------
/** Odayı kuran başlatır: eksik kalan yerlere bilgisayar girer, iki takım eşit olur. */
function sahaNetStart() {
  const my = sahaNet;
  if (!my?.host) return;
  const size = Math.max(1, sahaHumans(0), sahaHumans(1));
  const lineup = [];
  for (let side = 0; side < 2; side++) {
    my.slots.forEach((slot, i) => { if (slot && slot.side === side) lineup.push([side, slot.hero, i]); });
    while (lineup.filter((p) => p[0] === side).length < size) lineup.push([side, Math.floor(Math.random() * READY_COUNT), -1]);
  }
  my.lineup = lineup;
  my.difficulty = save.difficulty;
  for (const link of my.links) {
    link.kp = link.pp = null;
    sahaSend(link, { t: 'start', lineup, field: my.field, theme: my.theme, difficulty: my.difficulty });
  }
  beginSaha();
}
function beginSaha() {
  const my = sahaNet;
  my.playing = true;
  clearTimeout(my.timer);
  $('online').hidden = true;
  mode = 'saha';
  duo = false;
  level = 1;
  SOUNDS.power();
  startLevel();
  if (document.hidden) pause();
}
/** startSaha (saha.js) online'da buradan kurulur. */
function startSahaOnline() {
  const my = sahaNet;
  const lineup = my.lineup.map(([side, hero, owner]) => ({
    side, owner, hero: HEROES[hero] ?? HEROES[0],
    ctl: owner === my.you ? 'me' : !my.host ? 'ghost' : owner >= 0 && my.slots[owner] ? 'remote' : 'bot',
  }));
  const mine = lineup.find((p) => p.ctl === 'me');
  buildPitch(my.field, lineup, mine ? mine.side : 0, my.theme);
}

function sahaNetEnd() {
  const my = sahaNet;
  for (const link of my.links) {
    sahaSend(link, stateFor(link));
    sahaSend(link, { t: 'end', sc: pitch.score });
  }
  showSahaResult();
}
function showSahaResult() {
  const my = sahaNet, mine = pitch.mySide, a = pitch.score[mine], b = pitch.score[1 - mine];
  const won = a > b;
  SOUNDS[won ? 'win' : 'lose']();
  if (won) for (let i = 0; i < 12; i++) burst(Math.random() * W, Math.random() * H * 0.6, PARTY[i % PARTY.length]);
  showMessage({
    title: won ? 'Kazandınız! 🏆' : 'Harika maçtı! 💪',
    text: `${SAHA_COLORS[mine].icon} ${a} - ${b} ${SAHA_COLORS[1 - mine].icon}${my.host ? '' : ' Oda sahibi rövanşı başlatabilir.'}`,
    button: my.host ? '🔄 RÖVANŞ' : '⏳ BEKLE',
    hero: currentHero(),
    mood: won ? 'cheer' : 'happy',
    stars: addStars(REWARDS.duo),
    action: my.host ? sahaNetStart : () => { $('msgText').textContent = 'Oda sahibi rövanşı başlatınca maç başlar ⏳'; },
  });
}

// ---------- Sahanın durumu ----------
function stateFor(link) {
  const packet = {
    t: 's',
    b: [pitch.ball.x, pitch.ball.y, pitch.ball.vx, pitch.ball.vy].map(round),
    p: pitch.players.map((p) => [p.x, p.y, p.vx, p.vy, p.kicking > 0 ? 1 : 0].map(round)),
    sc: pitch.score,
    o: pitch.things.filter((thing) => thing.kind === 'fruit').map((f) => [f.x, f.y, f.vx, f.vy].map(round)),   // meyveler
    pa: round(pitch.pause),
    sb: pitch.scoredBy,
    fz: state === 'play' ? 0 : 1,
    ev: link.events,
  };
  link.events = [];
  return packet;
}

/** game.js her karede çağırır: odayı kuran durumu, katılan kendi isteğini gönderir. */
function sahaNetTick(dt) {
  const my = sahaNet;
  if (!my?.playing || mode !== 'saha' || !pitch || (state !== 'play' && state !== 'pause')) return;
  if (my.host) {
    for (const link of my.links) link.events.push(...pitch.events);
    pitch.events = [];
  }
  for (const link of my.links) {
    if (!link.pipe || (my.host && link.slot < 0)) continue;
    link.sendIn -= dt;
    if (link.sendIn > 0) continue;
    link.sendIn = link.pipe.relay ? SAHANET.relayRate : SAHANET.rate;
    if (!my.host) {
      const me = pitch.players.find((p) => p.ctl === 'me');
      if (me) sahaSend(link, { t: 'in', d: [round(me.input.x), round(me.input.y)], k: me.held ? 1 : 0, kp: kickCount, pp: passCount });
    } else if (link.pipe.waiting() < 20000) sahaSend(link, stateFor(link));   // yavaş internette eski durumlar birikmesin
  }
}

/** Katılan: gelen durumla düzeltir. Kendi oyuncusu yumuşakça, diğerleri daha hızlı yerine çekilir. */
function readSahaState(data) {
  const list = (value) => (Array.isArray(value) ? value : []);
  const { field } = pitch, m = field.margin + 60, far = 3000;
  const oldPause = pitch.pause;
  const sc = list(data.sc);
  const score = [0, 1].map((i) => Math.round(clampNumber(sc[i], 0, 99)));
  pitch.pause = clampNumber(data.pa, 0, 3);
  pitch.scoredBy = data.sb === 0 || data.sb === 1 ? data.sb : -1;
  pitch.frozen = data.fz === 1;
  const fresh = pitch.pause > oldPause + 0.3;   // golden sonra herkes yerine döner
  const pull = (thing, x, y, amount, snapAt) => {
    if (fresh || Math.hypot(x - thing.x, y - thing.y) > snapAt) { thing.x = x; thing.y = y; return; }
    thing.x += (x - thing.x) * amount;
    thing.y += (y - thing.y) * amount;
  };
  const b = list(data.b), ball = pitch.ball;
  pull(ball, clampNumber(b[0], -m, field.w + m), clampNumber(b[1], -m, field.h + m), 0.5, 120);
  ball.vx = clampNumber(b[2], -far, far);
  ball.vy = clampNumber(b[3], -far, far);
  list(data.p).slice(0, pitch.players.length).forEach((raw, i) => {
    const p = pitch.players[i], v = list(raw);
    const x = clampNumber(v[0], -m, field.w + m), y = clampNumber(v[1], -m, field.h + m);
    if (p.ctl === 'me') return pull(p, x, y, 0.15, 90);
    pull(p, x, y, 0.5, 120);
    p.vx = clampNumber(v[2], -far, far);
    p.vy = clampNumber(v[3], -far, far);
    p.kicking = v[4] === 1 ? 0.1 : 0;
  });
  const fruits = pitch.things.filter((thing) => thing.kind === 'fruit');
  list(data.o).slice(0, fruits.length).forEach((raw, i) => {
    const v = list(raw), fruit = fruits[i];
    pull(fruit, clampNumber(v[0], 0, field.w), clampNumber(v[1], 0, field.h), 0.5, 120);
    fruit.vx = clampNumber(v[2], -far, far);
    fruit.vy = clampNumber(v[3], -far, far);
  });
  for (const event of list(data.ev).slice(0, 20)) {
    if (Array.isArray(event) && Object.hasOwn(SAHA_EVENTS, event[0])) SAHA_EVENTS[event[0]](Math.round(clampNumber(event[1], 0, 20)));
  }
  if (score[0] !== pitch.score[0] || score[1] !== pitch.score[1]) {
    pitch.score = score;
    updateHud();
  }
}
