// Kahramanlar ve kötüler. Yeni kahraman eklemek için HEROES listesine bir satır,
// BODIES içine de gövdesini çizen bir fonksiyon ekleyin.
// Çizimler 100 x 100'lük bir karede, ortası (0, 0) olacak şekilde yapılır.

const INK = '#1b2a59';

// Kahramanların sürekli güçleri. Etkileri game.js içinde.
const POWERS = {
  heart: '❤️ Fazladan can',
  wide: '🧲 Uzun kollar',
  long: '⚡ Uzun süper güç',
  slow: '🐢 Zamanı yavaşlat',
  bolt: '🌩️ Bol şimşek',
  start: '🚀 Süper başlangıç',
};

const HEROES = [
  { id: 'tost', name: 'Kaptan Tost', cape: '#e6263c', mask: '#2667ff', power: 'heart' },
  { id: 'kupa', name: 'Turbo Kupa', cape: '#ffb300', mask: '#7a2fd0', power: 'start' },
  { id: 'ampul', name: 'Şimşek Ampul', cape: '#2667ff', mask: '#e6263c', power: 'bolt' },
  { id: 'kalem', name: 'Roket Kalem', cape: '#16a34a', mask: '#1b2a59', power: 'start' },
  { id: 'buz', name: 'Buz Küpü', cape: '#7a2fd0', mask: '#ff7a00', power: 'slow' },
  { id: 'top', name: 'Gol Topu', cape: '#ff4fa0', mask: '#16a34a', power: 'wide' },
  { id: 'simit', name: 'Süper Simit', cape: '#00a6a6', mask: '#e6263c', power: 'wide' },
  { id: 'caydanlik', name: 'Fokur Çaydanlık', cape: '#ffd21f', mask: '#1b2a59', power: 'long' },
  { id: 'terlik', name: 'Uçan Terlik', cape: '#ff7a00', mask: '#16a34a', power: 'bolt' },
  { id: 'semsiye', name: 'Fırtına Şemsiye', cape: '#16a34a', mask: '#1b2a59', power: 'heart' },
  { id: 'kaktus', name: 'Diken Kaktüs', cape: '#e6263c', mask: '#7a2fd0', power: 'long' },
  { id: 'saat', name: 'Zırzır Saat', cape: '#2667ff', mask: '#ff4fa0', power: 'slow' },
  { id: 'krampon', name: 'Rüzgâr Krampon', cape: '#ffd21f', mask: '#e6263c', power: 'start' },
  { id: 'davul', name: 'Gümbür Davul', cape: '#16a34a', mask: '#2667ff', power: 'bolt' },
  { id: 'kamera', name: 'Şipşak Kamera', cape: '#ff7a00', mask: '#7a2fd0', power: 'slow' },
  { id: 'firca', name: 'Gökkuşağı Fırça', cape: '#2667ff', mask: '#16a34a', power: 'wide' },
  { id: 'dondurma', name: 'Buzul Külah', cape: '#2667ff', mask: '#e6263c', power: 'slow' },
  { id: 'misir', name: 'Patpat Mısır', cape: '#ffb300', mask: '#1b2a59', power: 'bolt' },
  { id: 'fuze', name: 'Vınn Füze', cape: '#ff7a00', mask: '#2667ff', power: 'start' },
  { id: 'ekran', name: 'Cızırt Ekran', cape: '#16a34a', mask: '#ff4fa0', power: 'long' },
  { id: 'gitar', name: 'Tıngır Gitar', cape: '#7a2fd0', mask: '#1b2a59', power: 'wide' },
  { id: 'kitap', name: 'Bilge Kitap', cape: '#ffd21f', mask: '#e6263c', power: 'heart' },
  { id: 'balon', name: 'Pofuduk Balon', cape: '#00a6a6', mask: '#7a2fd0', power: 'slow' },
  { id: 'fener', name: 'Işıl Fener', cape: '#e6263c', mask: '#2667ff', power: 'bolt' },
  { id: 'yumurta', name: 'Çıtır Yumurta', cape: '#ff4fa0', mask: '#16a34a', power: 'heart' },
  { id: 'pizza', name: 'Dilim Pizza', cape: '#16a34a', mask: '#7a2fd0', power: 'long' },
  { id: 'canta', name: 'Tıkabasa Çanta', cape: '#ffb300', mask: '#e6263c', power: 'wide' },
  { id: 'mum', name: 'Pırpır Mum', cape: '#2667ff', mask: '#7a2fd0', power: 'long' },
  { id: 'zil', name: 'Çıngır Zil', cape: '#e6263c', mask: '#16a34a', power: 'start' },
  { id: 'miknatis', name: 'Çekim Mıknatıs', cape: '#ffd21f', mask: '#2667ff', power: 'wide' },
  { id: 'pasta', name: 'Katkat Pasta', cape: '#00a6a6', mask: '#e6263c', power: 'heart' },
  { id: 'yildiz', name: 'Parlak Yıldız', cape: '#7a2fd0', mask: '#2667ff', power: 'bolt' },
  { id: 'sapka', name: 'Abra Şapka', cape: '#e6263c', mask: '#ff7a00', power: 'slow' },
  { id: 'pil', name: 'Dolu Pil', cape: '#ff7a00', mask: '#1b2a59', power: 'long' },
  { id: 'eldiven', name: 'Çakbeş Eldiven', cape: '#2667ff', mask: '#16a34a', power: 'wide' },
  { id: 'zar', name: 'Şanslı Zar', cape: '#ff4fa0', mask: '#1b2a59', power: 'start' },
  { id: 'kilit', name: 'Klik Kilit', cape: '#16a34a', mask: '#e6263c', power: 'heart' },
  { id: 'kure', name: 'Gezgin Küre', cape: '#ffb300', mask: '#7a2fd0', power: 'slow' },
  { id: 'mantar', name: 'Benek Mantar', cape: '#2667ff', mask: '#16a34a', power: 'bolt' },
  { id: 'ucurtma', name: 'Dalgın Uçurtma', cape: '#ff7a00', mask: '#e6263c', power: 'start' },
  { id: 'cay', name: 'Demli Çay', cape: '#2667ff', mask: '#16a34a', power: 'long' },
  { id: 'kumbara', name: 'Şıngır Kumbara', cape: '#16a34a', mask: '#7a2fd0', power: 'wide' },
  { id: 'araba', name: 'Düdüt Araba', cape: '#ffd21f', mask: '#1b2a59', power: 'start' },
  { id: 'tren', name: 'Çufçuf Tren', cape: '#e6263c', mask: '#ff7a00', power: 'long' },
  { id: 'gemi', name: 'Dalga Gemi', cape: '#ff7a00', mask: '#2667ff', power: 'heart' },
  { id: 'robot', name: 'Bipbop Robot', cape: '#7a2fd0', mask: '#e6263c', power: 'bolt' },
  { id: 'ay', name: 'Uykucu Ay', cape: '#ff4fa0', mask: '#7a2fd0', power: 'slow' },
  { id: 'tac', name: 'Işıltı Taç', cape: '#e6263c', mask: '#2667ff', power: 'bolt' },
  { id: 'hediye', name: 'Sürpriz Hediye', cape: '#ffb300', mask: '#1b2a59', power: 'start' },
  { id: 'burger', name: 'Hapır Burger', cape: '#2667ff', mask: '#e6263c', power: 'heart' },
  { id: 'cizme', name: 'Şıpşıp Çizme', cape: '#ff4fa0', mask: '#2667ff', power: 'start' },
  { id: 'kova', name: 'Kumcu Kova', cape: '#16a34a', mask: '#ff7a00', power: 'wide' },
  { id: 'zarf', name: 'Postacı Zarf', cape: '#e6263c', mask: '#16a34a', power: 'start' },
  { id: 'isik', name: 'Durgeç Işık', cape: '#00a6a6', mask: '#7a2fd0', power: 'slow' },
  { id: 'radyo', name: 'Dımtıs Radyo', cape: '#ffd21f', mask: '#1b2a59', power: 'bolt' },
  { id: 'yastik', name: 'Mışıl Yastık', cape: '#ff7a00', mask: '#2667ff', power: 'slow' },
  { id: 'kalkan', name: 'Çelik Kalkan', cape: '#ffb300', mask: '#e6263c', power: 'heart' },
  { id: 'madalya', name: 'Altın Madalya', cape: '#16a34a', mask: '#7a2fd0', power: 'long' },
  { id: 'denizalti', name: 'Fosur Denizaltı', cape: '#e6263c', mask: '#1b2a59', power: 'long' },
  { id: 'sut', name: 'Lıkır Süt', cape: '#7a2fd0', mask: '#ff4fa0', power: 'heart' },
  { id: 'makas', name: 'Kırt Makas', cape: '#2667ff', mask: '#1b2a59', power: 'wide' },
  { id: 'cetvel', name: 'Ölçer Cetvel', cape: '#e6263c', mask: '#2667ff', power: 'long' },
  { id: 'hoparlor', name: 'Gümgüm Hoparlör', cape: '#ffd21f', mask: '#e6263c', power: 'bolt' },
  { id: 'discfircasi', name: 'Parıltı Diş Fırçası', cape: '#16a34a', mask: '#ff4fa0', power: 'heart' },
  { id: 'bulut', name: 'Pamuk Bulut', cape: '#7a2fd0', mask: '#2667ff', power: 'slow' },
  { id: 'tencere', name: 'Kapak Tencere', cape: '#00a6a6', mask: '#1b2a59', power: 'heart' },
  { id: 'mikrofon', name: 'Lalala Mikrofon', cape: '#ff4fa0', mask: '#7a2fd0', power: 'bolt' },
  { id: 'kaykay', name: 'Vızır Kaykay', cape: '#ff7a00', mask: '#16a34a', power: 'start' },
  { id: 'yoyo', name: 'Fırfır Yoyo', cape: '#16a34a', mask: '#e6263c', power: 'wide' },
  { id: 'sabun', name: 'Köpük Sabun', cape: '#2667ff', mask: '#ff7a00', power: 'slow' },
];

// Bölüm geçtikçe açılan kahraman sayısı; aşağıdakiler ve fotoğrafla eklenenler hep açıktır.
const DRAWN_COUNT = HEROES.length;

// Çocuğun tasarladığı kahramanlar: menüde en üstte durur, hemen seçilir ve havada uçar (fly).
HEROES.push(
  { id: 'roket', name: 'Roket', cape: '#ffd21f', mask: '#1b2a59', power: 'start' },
  { id: 'patlamis', name: 'Patlamış Mısır', cape: '#e6263c', mask: '#2667ff', power: 'bolt' },
  { id: 'ucandavul', name: 'Uçan Davul', cape: '#ffb300', mask: '#7a2fd0', power: 'bolt' },
  { id: 'sandalye', name: 'Uçan Sandalye', cape: '#2667ff', mask: '#e6263c', power: 'start' },
  { id: 'televizyon', name: 'Kanatlı Televizyon', cape: '#ff4fa0', mask: '#ff7a00', power: 'long' },
  { id: 'hali', name: 'Sürünen Halı', cape: '#16a34a', mask: '#2667ff', power: 'wide' },
  { id: 'koltuk', name: 'Parçalanmış Koltuk', cape: '#ffd21f', mask: '#e6263c', power: 'heart' },
  { id: 'dusunensaat', name: 'Düşünen Saat', cape: '#ff7a00', mask: '#7a2fd0', power: 'slow' },
  { id: 'mutfakrobotu', name: 'Delici Mutfak Robotu', cape: '#7a2fd0', mask: '#16a34a', power: 'long' },
  { id: 'damacana', name: 'Yaralı Damacana', cape: '#e6263c', mask: '#1b2a59', power: 'heart' },
);
for (const hero of HEROES.slice(DRAWN_COUNT)) hero.fly = true;
const READY_COUNT = HEROES.length;   // 7 ve sonrası fotoğraflar bunların arkasına eklenir
const PHOTO_SLOTS = 6;   // 1-6 numaralı fotoğraflar ilk 6 çizimin yerine geçer

/** resimler/<numara>.png, .jpg veya .jpeg dosyasını bulur; yoksa null döner. */
async function findPhoto(number) {
  for (const type of ['png', 'jpg', 'jpeg']) {
    const img = new Image();
    img.src = `resimler/${number}.${type}`;
    try {
      await img.decode();
    } catch {
      continue;
    }
    // Büyük telefon fotoğrafları oyunu yavaşlatmasın diye küçültülür.
    const fit = 300 / Math.max(img.width, img.height);
    const photo = document.createElement('canvas');
    photo.width = Math.round(img.width * fit);
    photo.height = Math.round(img.height * fit);
    photo.getContext('2d').drawImage(img, 0, 0, photo.width, photo.height);
    return { photo, framed: type !== 'png' };
  }
  return null;
}

/** 1-6 çizimlerin yerine geçer, 7 ve sonrası listeye yeni kahraman ekler. */
async function loadPhotos(onLoad) {
  if (typeof PHOTO_NAMES === 'undefined') return;   // internetteki sürümde isimler.js ve fotoğraf yoktur
  for (let number = 1; number <= 99; number++) {
    const found = await findPhoto(number);
    if (!found) {
      if (number > PHOTO_SLOTS) return;
      continue;
    }
    const index = number <= PHOTO_SLOTS ? number - 1 : READY_COUNT + number - PHOTO_SLOTS - 1;
    const powers = Object.keys(POWERS);
    const hero = HEROES[index] ?? { name: `Kahraman ${number}`, power: powers[number % powers.length] };
    Object.assign(hero, found);
    if (PHOTO_NAMES[number]) hero.name = PHOTO_NAMES[number];
    HEROES[index] = hero;
    onLoad();
  }
}

function drawPhoto(c, hero) {
  const { width, height } = hero.photo;
  const fit = 96 / Math.max(width, height);
  const w = width * fit, h = height * fit;
  c.save();
  if (hero.framed) {
    shape(c, '#fff', (p) => { p.roundRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 16); });
    c.beginPath();
    c.roundRect(-w / 2, -h / 2, w, h, 13);
    c.clip();
  }
  c.drawImage(hero.photo, -w / 2, -h / 2, w, h);
  c.restore();
}

function shape(c, fill, path) {
  c.beginPath();
  path(c);
  c.fillStyle = fill;
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = 3;
  c.lineJoin = 'round';
  c.stroke();
}

const BODIES = {
  tost(c) {
    shape(c, '#c9823a', (p) => { p.roundRect(-30, -22, 60, 56, 8); });
    shape(c, '#c9823a', (p) => { p.roundRect(-36, -36, 72, 30, 15); });
    c.fillStyle = '#ffe2a8';
    c.beginPath(); c.roundRect(-30, -31, 60, 20, 10); c.roundRect(-25, -22, 50, 51, 5); c.fill();
  },
  kupa(c) {
    c.beginPath(); c.arc(32, 2, 14, 0, 7); c.strokeStyle = INK; c.lineWidth = 12; c.stroke();
    c.strokeStyle = '#35c6b4'; c.lineWidth = 6; c.stroke();
    shape(c, '#35c6b4', (p) => { p.roundRect(-30, -32, 60, 66, 12); });
    shape(c, '#6b3a1e', (p) => { p.ellipse(0, -31, 30, 7, 0, 0, 7); });
  },
  ampul(c) {
    shape(c, '#9aa5b8', (p) => { p.roundRect(-14, 18, 28, 18, 5); });
    shape(c, '#ffe14d', (p) => { p.arc(0, -8, 32, 0, 7); });
    c.fillStyle = 'rgba(255,255,255,.7)';
    c.beginPath(); c.ellipse(-14, -27, 8, 4, -0.6, 0, 7); c.fill();
  },
  kalem(c) {
    shape(c, '#ffc021', (p) => { p.rect(-22, -18, 44, 44); });
    shape(c, '#ffe2b8', (p) => { p.moveTo(-22, -18); p.lineTo(0, -46); p.lineTo(22, -18); p.closePath(); });
    shape(c, INK, (p) => { p.moveTo(-6, -38); p.lineTo(0, -46); p.lineTo(6, -38); p.closePath(); });
    shape(c, '#ff7fa8', (p) => { p.roundRect(-22, 24, 44, 11, 4); });
  },
  buz(c) {
    shape(c, '#a8ecff', (p) => { p.roundRect(-33, -32, 66, 66, 12); });
    c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-24, -16); c.lineTo(-16, -24); c.moveTo(16, 26); c.lineTo(26, 16); c.stroke();
  },
  top(c) {
    shape(c, '#fff', (p) => { p.arc(0, 0, 35, 0, 7); });
    c.save(); c.beginPath(); c.arc(0, 0, 33, 0, 7); c.clip(); c.fillStyle = INK;
    for (const [x, y] of [[0, -35], [-34, 2], [34, 2], [-20, 34], [20, 34]]) {
      c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill();
    }
    c.restore();
  },
  simit(c) {
    c.beginPath(); c.arc(0, 0, 27, 0, 7);
    c.strokeStyle = INK; c.lineWidth = 25; c.stroke();
    c.strokeStyle = '#d98a35'; c.lineWidth = 19; c.stroke();
    c.fillStyle = '#fff0c4';
    for (let n = 0; n < 14; n++) {
      const a = n * 0.45, r = n % 2 ? 23 : 31;
      c.beginPath(); c.ellipse(Math.cos(a) * r, Math.sin(a) * r, 3, 1.7, a, 0, 7); c.fill();
    }
    shape(c, '#e8a552', (p) => { p.roundRect(-13, 5, 26, 24, 11); });
  },
  caydanlik(c) {
    c.beginPath(); c.arc(-34, 4, 13, 0, 7); c.strokeStyle = INK; c.lineWidth = 11; c.stroke();
    c.strokeStyle = '#3c4a63'; c.lineWidth = 5; c.stroke();
    shape(c, '#e2574c', (p) => { p.moveTo(24, 14); p.lineTo(48, -18); p.lineTo(38, -22); p.lineTo(24, -4); p.closePath(); });
    shape(c, '#e2574c', (p) => { p.ellipse(0, 4, 33, 31, 0, 0, 7); });
    shape(c, '#b93f36', (p) => { p.ellipse(0, -25, 19, 7, 0, 0, 7); });
    shape(c, '#3c4a63', (p) => { p.arc(0, -36, 6, 0, 7); });
  },
  terlik(c) {
    shape(c, '#4aa8ff', (p) => { p.moveTo(-18, 36); p.quadraticCurveTo(-30, 10, -32, -16); p.quadraticCurveTo(-30, -46, 0, -46); p.quadraticCurveTo(30, -46, 32, -16); p.quadraticCurveTo(30, 10, 18, 36); p.closePath(); });
    shape(c, '#ffe14d', (p) => { p.moveTo(-33, -14); p.quadraticCurveTo(0, -44, 33, -14); p.lineTo(31, 2); p.quadraticCurveTo(0, -22, -31, 2); p.closePath(); });
  },
  semsiye(c) {
    c.strokeStyle = INK; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 5); c.lineTo(0, 32); c.arc(8, 32, 8, Math.PI, 0, true); c.stroke();
    shape(c, '#ff8fc4', (p) => {
      p.arc(0, 10, 42, Math.PI, 0);
      for (const x of [28, 0, -28]) p.arc(x, 10, 14, 0, Math.PI);
      p.closePath();
    });
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, -32); c.lineTo(0, -41); c.stroke();
  },
  kaktus(c) {
    shape(c, '#57b85a', (p) => { p.roundRect(-42, -10, 16, 28, 8); });
    shape(c, '#57b85a', (p) => { p.roundRect(26, -22, 16, 30, 8); });
    shape(c, '#57b85a', (p) => { p.roundRect(-28, -42, 56, 72, 27); });
    c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.lineCap = 'round';
    for (const [x, y] of [[-14, -27], [2, -33], [15, -24], [-36, 2], [34, -9]]) { c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x + 3, y); c.moveTo(x, y - 3); c.lineTo(x, y + 3); c.stroke(); }
    shape(c, '#c9683a', (p) => { p.moveTo(-28, 28); p.lineTo(28, 28); p.lineTo(22, 42); p.lineTo(-22, 42); p.closePath(); });
    shape(c, '#ff6fa8', (p) => { p.arc(4, -43, 7, 0, 7); });
  },
  krampon(c) {
    for (const x of [-24, -6, 12, 28]) shape(c, '#fff', (p) => { p.roundRect(x - 4, 26, 9, 12, 2); });
    shape(c, '#ff3d81', (p) => { p.moveTo(-32, -38); p.lineTo(8, -38); p.lineTo(14, -14); p.quadraticCurveTo(42, -8, 42, 14); p.lineTo(40, 28); p.lineTo(-32, 28); p.closePath(); });
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-14, -30); c.lineTo(2, -30); c.moveTo(-12, -21); c.lineTo(5, -21); c.stroke();
  },
  davul(c) {
    c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-12, -34); c.lineTo(-32, -50); c.moveTo(12, -34); c.lineTo(32, -50); c.stroke();
    shape(c, '#ff5a36', (p) => { p.roundRect(-35, -28, 70, 62, 8); });
    c.strokeStyle = '#ffe14d'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-32, 30); c.lineTo(-20, 12); c.lineTo(-8, 30); c.moveTo(8, 30); c.lineTo(20, 12); c.lineTo(32, 30); c.stroke();
    shape(c, '#fff6d6', (p) => { p.ellipse(0, -28, 35, 9, 0, 0, 7); });
  },
  kamera(c) {
    shape(c, '#12b5cb', (p) => { p.roundRect(-18, -42, 36, 18, 5); });
    shape(c, '#12b5cb', (p) => { p.roundRect(-40, -30, 80, 62, 12); });
    shape(c, '#ffe14d', (p) => { p.roundRect(21, -25, 14, 9, 3); });
    shape(c, '#e8fbff', (p) => { p.arc(0, 9, 21, 0, 7); });
  },
  firca(c) {
    ['#e6263c', '#ff9a1f', '#ffe14d', '#3ccf5a', '#3d8bff'].forEach((color, n) => {
      shape(c, color, (p) => { p.roundRect(-27 + n * 11, -48 + Math.abs(n - 2) * 4, 11, 34, 5); });
    });
    shape(c, '#b9c4d8', (p) => { p.roundRect(-30, -19, 60, 14, 3); });
    shape(c, '#b777ff', (p) => { p.roundRect(-27, -12, 54, 48, 14); });
  },
  saat(c) {
    for (const side of [-1, 1]) shape(c, '#ffc021', (p) => { p.arc(side * 22, -33, 12, 0, 7); });
    shape(c, '#8a5cf0', (p) => { p.arc(0, 1, 35, 0, 7); });
    shape(c, '#fffdf2', (p) => { p.arc(0, 1, 27, 0, 7); });
    c.fillStyle = INK;
    for (const [x, y] of [[0, -21], [0, 24], [-22, 13], [22, 13]]) { c.beginPath(); c.arc(x, y, 2.5, 0, 7); c.fill(); }
  },
  dondurma(c) {
    shape(c, '#e0a052', (p) => { p.moveTo(-28, 0); p.lineTo(28, 0); p.lineTo(8, 38); p.lineTo(-8, 38); p.closePath(); });
    shape(c, '#ff9ccb', (p) => { p.arc(0, -10, 33, Math.PI, 0); for (const x of [22, 0, -22]) p.arc(x, -8, 11, 0, Math.PI); p.closePath(); });
    shape(c, '#e6263c', (p) => { p.arc(4, -44, 7, 0, 7); });
  },
  misir(c) {
    for (const [x, y] of [[-24, -28], [24, -28], [-9, -36], [10, -37], [0, -27]]) shape(c, '#fff3c2', (p) => { p.arc(x, y, 11, 0, 7); });
    shape(c, '#fff', (p) => { p.moveTo(-34, -24); p.lineTo(34, -24); p.lineTo(25, 36); p.lineTo(-25, 36); p.closePath(); });
    c.fillStyle = '#ff4d5e';
    for (const x of [-22, 0, 22]) { c.beginPath(); c.moveTo(x - 6, -22); c.lineTo(x + 6, -22); c.lineTo(x * 0.75 + 4, 34); c.lineTo(x * 0.75 - 4, 34); c.fill(); }
  },
  fuze(c) {
    for (const side of [-1, 1]) shape(c, '#ff5a36', (p) => { p.moveTo(side * 22, 8); p.lineTo(side * 40, 36); p.lineTo(side * 18, 32); p.closePath(); });
    shape(c, '#eef3ff', (p) => { p.moveTo(0, -50); p.quadraticCurveTo(30, -28, 27, 10); p.lineTo(22, 34); p.lineTo(-22, 34); p.lineTo(-27, 10); p.quadraticCurveTo(-30, -28, 0, -50); });
    shape(c, '#ff5a36', (p) => { p.moveTo(0, -50); p.quadraticCurveTo(15, -39, 21, -25); p.lineTo(-21, -25); p.quadraticCurveTo(-15, -39, 0, -50); });
  },
  ekran(c) {
    c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-18, -48); c.lineTo(0, -28); c.lineTo(18, -48); c.stroke();
    shape(c, '#b5703c', (p) => { p.roundRect(-39, -30, 78, 64, 12); });
    shape(c, '#bff3e6', (p) => { p.roundRect(-31, -23, 62, 47, 9); });
    for (const x of [-10, 10]) { c.fillStyle = '#ffe14d'; c.beginPath(); c.arc(x, 29, 3, 0, 7); c.fill(); }
  },
  gitar(c) {
    shape(c, '#7a4424', (p) => { p.rect(-6, -52, 12, 32); });
    shape(c, '#3d2a20', (p) => { p.roundRect(-11, -55, 22, 12, 4); });
    shape(c, '#f28c38', (p) => { p.arc(0, -8, 26, 0.8 * Math.PI, 0.2 * Math.PI); p.arc(0, 14, 33, -0.15 * Math.PI, 1.15 * Math.PI); p.closePath(); });
    c.strokeStyle = '#fff'; c.lineWidth = 1.5;
    for (const x of [-3, 0, 3]) { c.beginPath(); c.moveTo(x, -50); c.lineTo(x, 40); c.stroke(); }
  },
  kitap(c) {
    shape(c, '#fffdf2', (p) => { p.roundRect(-26, -34, 60, 68, 4); });
    c.strokeStyle = '#b9c4d8'; c.lineWidth = 2;
    for (const x of [28, 31]) { c.beginPath(); c.moveTo(x, -31); c.lineTo(x, 31); c.stroke(); }
    shape(c, '#3a7bd5', (p) => { p.roundRect(-32, -38, 57, 74, 6); });
    c.fillStyle = '#ffe14d';
    c.fillRect(-25, -38, 5, 74); c.fillRect(-12, -29, 30, 7);
  },
  balon(c) {
    c.strokeStyle = INK; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 34); c.quadraticCurveTo(14, 40, 2, 48); c.stroke();
    shape(c, '#ff5d8f', (p) => { p.moveTo(-8, 38); p.lineTo(0, 28); p.lineTo(8, 38); p.closePath(); });
    shape(c, '#ff5d8f', (p) => { p.ellipse(0, -6, 35, 39, 0, 0, 7); });
    c.fillStyle = 'rgba(255,255,255,.7)';
    c.beginPath(); c.ellipse(-17, -28, 9, 5, -0.7, 0, 7); c.fill();
  },
  fener(c) {
    c.fillStyle = 'rgba(255,240,130,.75)';
    c.beginPath(); c.moveTo(-30, -32); c.lineTo(-44, -54); c.lineTo(44, -54); c.lineTo(30, -32); c.fill();
    shape(c, '#ffe14d', (p) => { p.ellipse(0, -32, 34, 8, 0, 0, 7); });
    shape(c, '#2fb7a0', (p) => { p.moveTo(-34, -30); p.lineTo(34, -30); p.lineTo(25, 0); p.lineTo(25, 36); p.lineTo(-25, 36); p.lineTo(-25, 0); p.closePath(); });
    shape(c, '#ff5a36', (p) => { p.roundRect(-7, 23, 14, 9, 4); });
  },
  yumurta(c) {
    shape(c, '#fffaf0', (p) => { p.moveTo(0, -46); p.bezierCurveTo(24, -46, 37, -8, 35, 8); p.bezierCurveTo(33, 44, -33, 44, -35, 8); p.bezierCurveTo(-37, -8, -24, -46, 0, -46); });
    c.strokeStyle = '#f0a020'; c.lineWidth = 4; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-26, -20); c.lineTo(-16, -28); c.lineTo(-6, -19); c.lineTo(5, -29); c.lineTo(15, -19); c.lineTo(26, -26); c.stroke();
  },
  pizza(c) {
    shape(c, '#ffd35c', (p) => { p.moveTo(-40, -24); p.lineTo(40, -24); p.lineTo(6, 38); p.quadraticCurveTo(0, 44, -6, 38); p.closePath(); });
    shape(c, '#d98a35', (p) => { p.roundRect(-45, -38, 90, 18, 9); });
    c.fillStyle = '#e2453c';
    for (const [x, y, r] of [[-28, -13, 5], [29, -12, 5], [0, 29, 5]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  },
  canta(c) {
    c.beginPath(); c.arc(0, -34, 11, Math.PI, 0); c.strokeStyle = INK; c.lineWidth = 7; c.stroke();
    for (const side of [-1, 1]) shape(c, '#e0861a', (p) => { p.roundRect(side * 33 - 8, 2, 16, 27, 6); });
    shape(c, '#3ccf5a', (p) => { p.roundRect(-32, -36, 64, 72, 18); });
    shape(c, '#ffe14d', (p) => { p.roundRect(-21, 10, 42, 22, 7); });
  },
  mum(c) {
    shape(c, '#ff9a1f', (p) => { p.moveTo(0, -56); p.quadraticCurveTo(16, -36, 0, -30); p.quadraticCurveTo(-16, -36, 0, -56); });
    shape(c, '#c9a0ff', (p) => { p.roundRect(-27, -29, 54, 64, 8); });
    shape(c, '#efe0ff', (p) => { p.moveTo(-27, -28); p.lineTo(27, -28); p.lineTo(27, -14); p.quadraticCurveTo(20, -4, 14, -16); p.quadraticCurveTo(0, -8, -8, -17); p.quadraticCurveTo(-18, 2, -27, -14); p.closePath(); });
    shape(c, '#ffc021', (p) => { p.roundRect(-36, 29, 72, 9, 4); });
  },
  zil(c) {
    shape(c, '#e0861a', (p) => { p.arc(0, 34, 9, 0, 7); });
    shape(c, '#e0861a', (p) => { p.arc(0, -41, 7, 0, 7); });
    shape(c, '#ffd21f', (p) => { p.moveTo(-40, 30); p.quadraticCurveTo(-28, 20, -28, -8); p.quadraticCurveTo(-26, -38, 0, -38); p.quadraticCurveTo(26, -38, 28, -8); p.quadraticCurveTo(28, 20, 40, 30); p.closePath(); });
  },
  miknatis(c) {
    shape(c, '#e6263c', (p) => { p.moveTo(-36, -44); p.lineTo(-13, -44); p.lineTo(-13, -14); p.lineTo(13, -14); p.lineTo(13, -44); p.lineTo(36, -44); p.lineTo(36, 4); p.arc(0, 4, 36, 0, Math.PI); p.closePath(); });
    for (const x of [-36, 13]) shape(c, '#eef3ff', (p) => { p.rect(x, -46, 23, 15); });
  },
  pasta(c) {
    shape(c, '#3d8bff', (p) => { p.rect(-3, -50, 6, 17); });
    shape(c, '#ff9a1f', (p) => { p.ellipse(0, -53, 4, 6, 0, 0, 7); });
    shape(c, '#fff0d0', (p) => { p.roundRect(-24, -34, 48, 28, 6); });
    shape(c, '#b5703c', (p) => { p.roundRect(-37, -12, 74, 47, 7); });
    shape(c, '#ff9ccb', (p) => { p.moveTo(-37, -14); p.lineTo(37, -14); p.lineTo(37, 0); for (const x of [28, 9, -10, -28]) p.arc(x, 0, 9, 0, Math.PI); p.closePath(); });
  },
  yildiz(c) {
    shape(c, '#ffe14d', (p) => {
      for (let n = 0; n < 10; n++) { const a = n * Math.PI / 5 - Math.PI / 2, r = n % 2 ? 29 : 48; p.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      p.closePath();
    });
  },
  sapka(c) {
    shape(c, '#fff', (p) => { p.ellipse(-9, -46, 5, 13, -0.2, 0, 7); });
    shape(c, '#fff', (p) => { p.ellipse(9, -46, 5, 13, 0.2, 0, 7); });
    shape(c, '#4b3a78', (p) => { p.moveTo(-32, -34); p.lineTo(32, -34); p.lineTo(27, 30); p.lineTo(-27, 30); p.closePath(); });
    shape(c, '#e6263c', (p) => { p.rect(-31, -31, 62, 12); });
    shape(c, '#4b3a78', (p) => { p.ellipse(0, 30, 43, 8, 0, 0, 7); });
    shape(c, '#a894e0', (p) => { p.roundRect(-14, 8, 28, 17, 8); });
  },
  pil(c) {
    shape(c, '#c9d3e6', (p) => { p.roundRect(-11, -45, 22, 14, 4); });
    shape(c, '#3ccf5a', (p) => { p.roundRect(-28, -35, 56, 71, 10); });
    c.fillStyle = INK; c.fillRect(-26, -21, 52, 5);
    shape(c, '#ffe14d', (p) => { p.moveTo(17, 10); p.lineTo(9, 22); p.lineTo(15, 22); p.lineTo(12, 33); p.lineTo(23, 18); p.lineTo(17, 18); p.closePath(); });
  },
  eldiven(c) {
    for (const [x, y] of [[-27, -36], [-9, -46], [9, -46]]) shape(c, '#ff7a4d', (p) => { p.roundRect(x, y, 17, 46, 8); });
    shape(c, '#ff7a4d', (p) => { p.ellipse(34, -2, 9, 20, 0.5, 0, 7); });
    shape(c, '#ff7a4d', (p) => { p.roundRect(-29, -18, 58, 48, 16); });
    shape(c, '#fff3c2', (p) => { p.roundRect(-30, 25, 60, 13, 6); });
  },
  zar(c) {
    shape(c, '#c9304a', (p) => { p.moveTo(-34, -24); p.lineTo(-20, -42); p.lineTo(42, -42); p.lineTo(42, 18); p.lineTo(32, 34); p.closePath(); });
    shape(c, '#ff5a6e', (p) => { p.roundRect(-35, -28, 66, 64, 11); });
    c.fillStyle = '#fff';
    for (const [x, y] of [[-25, -20], [21, -20], [-25, 27], [21, 27]]) { c.beginPath(); c.arc(x, y, 4.5, 0, 7); c.fill(); }
  },
  kilit(c) {
    c.beginPath(); c.moveTo(-18, -18); c.lineTo(-18, -30); c.arc(0, -30, 18, Math.PI, 0); c.lineTo(18, -18);
    c.strokeStyle = INK; c.lineWidth = 14; c.stroke(); c.strokeStyle = '#c9d3e6'; c.lineWidth = 8; c.stroke();
    shape(c, '#ffc021', (p) => { p.roundRect(-34, -21, 68, 57, 12); });
    c.fillStyle = INK;
    c.beginPath(); c.arc(21, 20, 4, 0, 7); c.fill(); c.fillRect(19.5, 21, 3, 9);
  },
  kure(c) {
    c.beginPath(); c.arc(0, -4, 40, -0.4 * Math.PI, 0.6 * Math.PI); c.strokeStyle = INK; c.lineWidth = 8; c.stroke();
    c.strokeStyle = '#ffc021'; c.lineWidth = 3; c.stroke();
    shape(c, '#b5703c', (p) => { p.roundRect(-22, 30, 44, 8, 4); });
    shape(c, '#4aa8ff', (p) => { p.arc(0, -4, 34, 0, 7); });
    c.save(); c.beginPath(); c.arc(0, -4, 32, 0, 7); c.clip(); c.fillStyle = '#57c95a';
    for (const [x, y, w, h] of [[-19, -25, 15, 9], [21, -20, 12, 11], [-25, 14, 12, 10], [17, 20, 15, 8]]) { c.beginPath(); c.ellipse(x, y, w, h, 0.4, 0, 7); c.fill(); }
    c.restore();
  },
  mantar(c) {
    shape(c, '#fff0d0', (p) => { p.moveTo(-23, -14); p.lineTo(23, -14); p.quadraticCurveTo(20, 12, 28, 35); p.lineTo(-28, 35); p.quadraticCurveTo(-20, 12, -23, -14); });
    shape(c, '#9a5cff', (p) => { p.moveTo(-44, -10); p.quadraticCurveTo(-40, -48, 0, -48); p.quadraticCurveTo(40, -48, 44, -10); p.quadraticCurveTo(0, -20, -44, -10); });
    c.fillStyle = '#ffe14d';
    for (const [x, y, r] of [[-24, -27, 6], [2, -36, 7], [26, -25, 5]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  },
  ucurtma(c) {
    const corners = [[0, -50], [40, -4], [0, 40], [-40, -4]];
    shape(c, '#3ccf5a', (p) => { for (const [x, y] of corners) p.lineTo(x, y); p.closePath(); });
    ['#ff5d8f', '#ffe14d', '#3d8bff', '#3ccf5a'].forEach((color, n) => {
      const a = corners[n], b = corners[(n + 1) % 4];
      c.fillStyle = color;
      c.beginPath(); c.moveTo(0, -4); c.lineTo(a[0] * 0.94, a[1] * 0.94); c.lineTo(b[0] * 0.94, b[1] * 0.94); c.fill();
    });
  },
  cay(c) {
    shape(c, '#eef3ff', (p) => { p.ellipse(0, 36, 40, 7, 0, 0, 7); });
    const glass = (p) => { p.moveTo(-31, -44); p.lineTo(31, -44); p.bezierCurveTo(30, -22, 22, -16, 28, 4); p.quadraticCurveTo(34, 34, 14, 35); p.lineTo(-14, 35); p.quadraticCurveTo(-34, 34, -28, 4); p.bezierCurveTo(-22, -16, -30, -22, -31, -44); p.closePath(); };
    shape(c, '#d9481c', glass);
    c.save(); c.beginPath(); glass(c); c.clip(); c.fillStyle = '#e8fbff'; c.fillRect(-40, -43, 80, 11); c.restore();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-23, 12); c.quadraticCurveTo(-25, 22, -19, 28); c.stroke();
  },
  kumbara(c) {
    shape(c, '#ffc021', (p) => { p.arc(0, -42, 11, 0, 7); });
    for (const side of [-1, 1]) shape(c, '#ff8fb5', (p) => { p.moveTo(side * 32, -14); p.lineTo(side * 34, -42); p.lineTo(side * 10, -30); p.closePath(); });
    shape(c, '#ffa9c8', (p) => { p.ellipse(0, 3, 39, 33, 0, 0, 7); });
    c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-9, -23); c.lineTo(9, -23); c.stroke();
    c.fillStyle = '#ff6f9f';
    for (const side of [-1, 1]) { c.beginPath(); c.arc(side * 24, 15, 5, 0, 7); c.fill(); }
  },
  araba(c) {
    for (const side of [-1, 1]) shape(c, '#3c4a63', (p) => { p.roundRect(side * 29 - 8, 22, 16, 19, 5); });
    shape(c, '#ff3d4f', (p) => { p.moveTo(-31, -10); p.lineTo(-23, -40); p.lineTo(23, -40); p.lineTo(31, -10); p.closePath(); });
    shape(c, '#bfeaff', (p) => { p.moveTo(-23, -12); p.lineTo(-17, -33); p.lineTo(17, -33); p.lineTo(23, -12); p.closePath(); });
    shape(c, '#ff3d4f', (p) => { p.roundRect(-43, -14, 86, 43, 13); });
    for (const side of [-1, 1]) shape(c, '#ffe14d', (p) => { p.arc(side * 32, 13, 7, 0, 7); });
  },
  tren(c) {
    shape(c, '#3c4a63', (p) => { p.moveTo(-9, -32); p.lineTo(-14, -52); p.lineTo(14, -52); p.lineTo(9, -32); p.closePath(); });
    shape(c, '#2f9e5b', (p) => { p.roundRect(-39, -22, 78, 46, 8); });
    shape(c, '#58cf86', (p) => { p.arc(0, -2, 32, 0, 7); });
    shape(c, '#e6263c', (p) => { p.moveTo(-34, 26); p.lineTo(34, 26); p.lineTo(43, 40); p.lineTo(-43, 40); p.closePath(); });
    c.strokeStyle = '#fff'; c.lineWidth = 3;
    for (const x of [-20, 0, 20]) { c.beginPath(); c.moveTo(x, 29); c.lineTo(x * 1.2, 37); c.stroke(); }
  },
  gemi(c) {
    shape(c, '#e6263c', (p) => { p.roundRect(-9, -52, 18, 20, 3); });
    c.fillStyle = '#fff'; c.fillRect(-7, -46, 14, 5);
    shape(c, '#ffffff', (p) => { p.roundRect(-28, -34, 56, 40, 6); });
    shape(c, '#2f8fe0', (p) => { p.moveTo(-47, 3); p.lineTo(47, 3); p.quadraticCurveTo(42, 34, 24, 37); p.lineTo(-24, 37); p.quadraticCurveTo(-42, 34, -47, 3); p.closePath(); });
    c.fillStyle = '#ffe14d';
    for (const side of [-1, 1]) { c.beginPath(); c.arc(side * 30, 18, 4.5, 0, 7); c.fill(); }
  },
  robot(c) {
    c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -30); c.lineTo(0, -46); c.stroke();
    shape(c, '#ff3d81', (p) => { p.arc(0, -48, 6, 0, 7); });
    for (const side of [-1, 1]) shape(c, '#ffc021', (p) => { p.roundRect(side * 37 - 6, -14, 12, 22, 4); });
    shape(c, '#9fd3e6', (p) => { p.roundRect(-35, -34, 70, 70, 10); });
    shape(c, '#e8fbff', (p) => { p.roundRect(-28, -20, 56, 48, 8); });
    c.fillStyle = INK;
    for (const [x, y] of [[-28, -27], [28, -27], [-28, 31], [28, 31]]) { c.beginPath(); c.arc(x, y, 2, 0, 7); c.fill(); }
  },
  ay(c) {
    shape(c, '#fff0a8', (p) => { p.arc(0, 2, 36, 0, 7); });
    c.fillStyle = '#ecd273';
    for (const [x, y, r] of [[-25, 14, 5], [24, 18, 6], [-12, 30, 4]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    shape(c, '#4a6fe0', (p) => { p.moveTo(-31, -17); p.quadraticCurveTo(-20, -54, 14, -50); p.quadraticCurveTo(36, -46, 43, -24); p.quadraticCurveTo(34, -32, 24, -31); p.lineTo(31, -17); p.quadraticCurveTo(0, -30, -31, -17); p.closePath(); });
    shape(c, '#fff', (p) => { p.arc(43, -20, 7, 0, 7); });
  },
  tac(c) {
    shape(c, '#ffd21f', (p) => { p.moveTo(-38, 34); p.lineTo(-44, -30); p.lineTo(-22, -14); p.lineTo(0, -46); p.lineTo(22, -14); p.lineTo(44, -30); p.lineTo(38, 34); p.closePath(); });
    [['#ff3d81', -44, -32], ['#3ccf5a', 0, -47], ['#3d8bff', 44, -32]].forEach(([color, x, y]) => shape(c, color, (p) => { p.arc(x, y, 6, 0, 7); }));
    shape(c, '#e0861a', (p) => { p.roundRect(-40, 25, 80, 12, 5); });
  },
  hediye(c) {
    for (const side of [-1, 1]) shape(c, '#ffe14d', (p) => { p.ellipse(side * 14, -42, 14, 8, side * 0.45, 0, 7); });
    shape(c, '#b65cff', (p) => { p.roundRect(-33, -22, 66, 58, 5); });
    c.fillStyle = '#ffe14d'; c.fillRect(-7, -20, 14, 54);
    shape(c, '#c98aff', (p) => { p.roundRect(-39, -34, 78, 17, 5); });
    shape(c, '#ffe14d', (p) => { p.roundRect(-8, -35, 16, 19, 3); });
  },
  burger(c) {
    shape(c, '#e9a24a', (p) => { p.roundRect(-36, 31, 72, 12, 6); });
    shape(c, '#7a4424', (p) => { p.roundRect(-41, 24, 82, 11, 5); });
    shape(c, '#f0b058', (p) => { p.moveTo(-40, 23); p.quadraticCurveTo(-46, -44, 0, -44); p.quadraticCurveTo(46, -44, 40, 23); p.closePath(); });
    shape(c, '#5fcf4f', (p) => { p.moveTo(-44, 22); p.lineTo(44, 22); for (const x of [33, 11, -11, -33]) p.arc(x, 23, 11, 0, Math.PI); p.closePath(); });
    shape(c, '#7a4424', (p) => { p.roundRect(-41, 29, 82, 7, 3); });
    c.fillStyle = '#fff3c2';
    for (const [x, y] of [[-20, -26], [-4, -34], [14, -30], [27, -18], [4, -22]]) { c.beginPath(); c.ellipse(x, y, 3.5, 2, 0.5, 0, 7); c.fill(); }
  },
  cizme(c) {
    shape(c, '#ffd21f', (p) => { p.moveTo(-29, -42); p.lineTo(27, -42); p.lineTo(27, 4); p.quadraticCurveTo(47, 8, 46, 32); p.lineTo(-29, 32); p.closePath(); });
    shape(c, '#e0861a', (p) => { p.roundRect(-33, 29, 82, 10, 4); });
    shape(c, '#fff3b8', (p) => { p.roundRect(-33, -47, 64, 14, 5); });
  },
  kova(c) {
    c.beginPath(); c.arc(0, -20, 31, Math.PI, 0); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke();
    shape(c, '#f0cf86', (p) => { p.ellipse(0, -24, 30, 15, 0, 0, 7); });
    shape(c, '#22b8d6', (p) => { p.moveTo(-36, -20); p.lineTo(36, -20); p.lineTo(26, 37); p.lineTo(-26, 37); p.closePath(); });
    shape(c, '#7fe0f0', (p) => { p.roundRect(-40, -26, 80, 11, 5); });
  },
  zarf(c) {
    shape(c, '#fff6e0', (p) => { p.roundRect(-44, -32, 88, 66, 6); });
    c.strokeStyle = INK; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-42, 32); c.lineTo(-18, 8); c.moveTo(42, 32); c.lineTo(18, 8); c.stroke();
    shape(c, '#ffd9a0', (p) => { p.moveTo(-43, -31); p.lineTo(43, -31); p.lineTo(4, 5); p.quadraticCurveTo(0, 8, -4, 5); p.closePath(); });
    shape(c, '#ff3d4f', (p) => { p.arc(30, 22, 6, 0, 7); });
  },
  isik(c) {
    for (const side of [-1, 1]) for (const y of [-34, 14]) shape(c, '#3c4a63', (p) => { p.moveTo(side * 24, y); p.lineTo(side * 40, y); p.lineTo(side * 24, y + 15); p.closePath(); });
    shape(c, '#5b6b8c', (p) => { p.roundRect(-28, -52, 56, 90, 14); });
    shape(c, '#ff3d4f', (p) => { p.arc(0, -33, 12, 0, 7); });
    shape(c, '#ffd21f', (p) => { p.arc(0, -3, 12, 0, 7); });
    shape(c, '#3ccf5a', (p) => { p.arc(0, 22, 13, 0, 7); });
  },
  radyo(c) {
    c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(22, -28); c.lineTo(38, -52); c.stroke();
    c.beginPath(); c.roundRect(-24, -42, 40, 22, 8); c.lineWidth = 5; c.stroke();
    shape(c, '#ff8fc4', (p) => { p.roundRect(-46, -29, 92, 63, 12); });
    for (const side of [-1, 1]) { shape(c, '#4b3a78', (p) => { p.arc(side * 31, 17, 11, 0, 7); }); shape(c, '#ffe14d', (p) => { p.arc(side * 31, 17, 4, 0, 7); }); }
    c.fillStyle = '#fff'; c.fillRect(-32, -23, 64, 6);
  },
  yastik(c) {
    shape(c, '#b9e3ff', (p) => { p.moveTo(-45, -36); p.quadraticCurveTo(0, -24, 45, -36); p.quadraticCurveTo(34, 0, 45, 36); p.quadraticCurveTo(0, 26, -45, 36); p.quadraticCurveTo(-34, 0, -45, -36); p.closePath(); });
    c.fillStyle = '#fff';
    for (const [x, y] of [[-29, -23], [0, -22], [29, -23], [-31, 17], [31, 17]]) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
  },
  kalkan(c) {
    const path = (k) => (p) => { p.moveTo(0, -46 * k); p.quadraticCurveTo(20 * k, -34 * k, 38 * k, -34 * k); p.quadraticCurveTo(42 * k, 20 * k, 0, 42 * k); p.quadraticCurveTo(-42 * k, 20 * k, -38 * k, -34 * k); p.quadraticCurveTo(-20 * k, -34 * k, 0, -46 * k); p.closePath(); };
    shape(c, '#c9d3e6', path(1));
    shape(c, '#3fb8a8', path(0.8));
    c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -24, 5, 0, 7); c.fill();
  },
  madalya(c) {
    for (const side of [-1, 1]) shape(c, side < 0 ? '#e6263c' : '#3d8bff', (p) => { p.moveTo(side * 8, -52); p.lineTo(side * 30, -52); p.lineTo(side * 14, -20); p.lineTo(side * -4, -24); p.closePath(); });
    shape(c, '#ffb300', (p) => { for (let n = 0; n < 24; n++) { const a = n * Math.PI / 12, r = n % 2 ? 33 : 38; p.lineTo(Math.cos(a) * r, 3 + Math.sin(a) * r); } p.closePath(); });
    shape(c, '#ffe14d', (p) => { p.arc(0, 3, 28, 0, 7); });
  },
  denizalti(c) {
    c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(4, -32); c.lineTo(4, -50); c.lineTo(17, -50); c.stroke();
    for (const side of [-1, 1]) shape(c, '#ff8a1f', (p) => { p.ellipse(-46, side * 12 + 4, 6, 11, 0, 0, 7); });
    shape(c, '#e0a800', (p) => { p.roundRect(-16, -40, 34, 22, 7); });
    shape(c, '#ffd21f', (p) => { p.ellipse(2, 4, 45, 31, 0, 0, 7); });
    for (const side of [-1, 1]) shape(c, '#bfeaff', (p) => { p.arc(2 + side * 31, 12, 6, 0, 7); });
  },
  sut(c) {
    shape(c, '#e8edf7', (p) => { p.roundRect(-22, -53, 44, 12, 3); });
    shape(c, '#bfe0ff', (p) => { p.moveTo(-22, -42); p.lineTo(22, -42); p.lineTo(31, -20); p.lineTo(-31, -20); p.closePath(); });
    shape(c, '#fff', (p) => { p.roundRect(-31, -21, 62, 57, 4); });
    c.fillStyle = '#4aa8ff';
    c.beginPath(); c.moveTo(-29, 26); c.quadraticCurveTo(-15, 18, 0, 26); c.quadraticCurveTo(15, 34, 29, 26); c.lineTo(29, 34); c.lineTo(-29, 34); c.fill();
  },
  makas(c, t) {
    const snip = Math.sin(t * 6) * 0.12;   // ağzını açıp kapar
    for (const side of [-1, 1]) {
      c.save(); c.rotate(side * (0.4 + snip));
      shape(c, '#c9d3e6', (p) => { p.moveTo(-9, 0); p.lineTo(0, -56); p.lineTo(9, 0); p.closePath(); });
      c.restore();
    }
    for (const side of [-1, 1]) {
      c.beginPath(); c.arc(side * 21, 33, 11, 0, 7);
      c.strokeStyle = INK; c.lineWidth = 12; c.stroke();
      c.strokeStyle = '#ff3d4f'; c.lineWidth = 6; c.stroke();
    }
    shape(c, '#ff3d4f', (p) => { p.arc(0, 2, 29, 0, 7); });
    shape(c, '#c9d3e6', (p) => { p.arc(0, -21, 4, 0, 7); });
  },
  cetvel(c) {
    shape(c, '#ffd21f', (p) => { p.roundRect(-27, -48, 54, 88, 6); });
    c.strokeStyle = INK; c.lineWidth = 2.5; c.lineCap = 'round';
    c.beginPath();
    for (let y = -40; y <= 32; y += 8) { const w = (y + 40) % 24 === 0 ? 13 : 7; c.moveTo(-27, y); c.lineTo(-27 + w, y); }
    c.stroke();
    c.fillStyle = '#ff9f1c'; c.fillRect(-24, 30, 48, 7);
  },
  hoparlor(c, t) {
    for (let n = 0; n < 2; n++) {   // yanından çıkıp süzülen notalar
      const rise = (t * 0.7 + n * 0.5) % 1, x = (n ? 44 : -44) + Math.sin(rise * 6) * 4, y = 10 - rise * 50;
      c.save(); c.globalAlpha *= 1 - rise;
      shape(c, INK, (p) => { p.ellipse(x, y, 5, 4, -0.4, 0, 7); });
      c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + 4, y); c.lineTo(x + 4, y - 15); c.lineTo(x + 10, y - 11); c.stroke();
      c.restore();
    }
    shape(c, '#3c4a63', (p) => { p.roundRect(-33, -46, 66, 86, 10); });
    const thump = 1 + Math.max(0, Math.sin(t * 8)) * 0.06;   // müziğin ritmiyle zıplayan zar
    shape(c, '#9aa5b8', (p) => { p.arc(0, -31, 9 * thump, 0, 7); });
    shape(c, '#9aa5b8', (p) => { p.arc(0, 8, 28 * thump, 0, 7); });
  },
  discfircasi(c, t) {
    shape(c, '#4aa8ff', (p) => { p.roundRect(-24, -30, 48, 72, 14); });
    shape(c, '#fff', (p) => { p.roundRect(-24, -50, 48, 20, 4); });
    c.strokeStyle = '#4aa8ff'; c.lineWidth = 3;
    c.beginPath(); for (let x = -16; x <= 16; x += 8) { c.moveTo(x, -47); c.lineTo(x, -33); } c.stroke();
    // Üstündeki çizgili diş macunu sallanır.
    const sway = Math.sin(t * 5) * 3;
    shape(c, '#fff', (p) => { p.moveTo(-18, -50); p.quadraticCurveTo(-10 + sway, -64, 0 + sway, -58); p.quadraticCurveTo(12 + sway, -64, 18, -50); p.closePath(); });
    c.strokeStyle = '#ff5a6e'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-10, -52); c.quadraticCurveTo(sway, -60, 10, -52); c.stroke();
    c.fillStyle = '#fff';   // parıltı
    const glint = 3 + Math.sin(t * 7) * 2;
    c.beginPath(); c.moveTo(34, -40 - glint * 2); c.lineTo(36, -42); c.lineTo(34 + glint * 2, -40); c.lineTo(36, -38); c.lineTo(34, -40 + glint * 2); c.lineTo(32, -38); c.lineTo(34 - glint * 2, -40); c.lineTo(32, -42); c.fill();
  },
  bulut(c, t) {
    for (let n = 0; n < 3; n++) {   // altından damlayan yağmur
      const fall = (t * 1.2 + n * 0.33) % 1, x = -22 + n * 22;
      c.save(); c.globalAlpha *= 1 - fall;
      shape(c, '#4aa8ff', (p) => { const y = 34 + fall * 26; p.moveTo(x, y - 7); p.quadraticCurveTo(x + 6, y + 4, x, y + 4); p.quadraticCurveTo(x - 6, y + 4, x, y - 7); });
      c.restore();
    }
    const puffs = [[-26, 6, 18], [-12, -16, 20], [12, -20, 22], [30, 0, 18], [0, 14, 24]];
    for (const [x, y, r] of puffs) shape(c, '#fff', (p) => { p.arc(x, y, r, 0, 7); });
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 2, 32, 24, 0, 0, 7); c.fill();
  },
  tencere(c, t) {
    for (let n = 0; n < 2; n++) {   // buhar
      const rise = (t * 0.8 + n * 0.5) % 1;
      c.save(); c.globalAlpha *= 0.8 * (1 - rise);
      c.fillStyle = '#fff'; c.beginPath(); c.arc((n ? 14 : -14) + Math.sin(rise * 8) * 4, -40 - rise * 22, 6 + rise * 6, 0, 7); c.fill();
      c.restore();
    }
    for (const side of [-1, 1]) shape(c, '#3c4a63', (p) => { p.roundRect(side * 44 - 8, -14, 16, 9, 4); });
    shape(c, '#e6263c', (p) => { p.roundRect(-38, -22, 76, 60, 10); });
    const hop = Math.abs(Math.sin(t * 9)) * 4;   // kaynarken kapak zıplar
    shape(c, '#c9d3e6', (p) => { p.ellipse(0, -24 - hop, 40, 8, 0, 0, 7); });
    shape(c, '#3c4a63', (p) => { p.roundRect(-8, -36 - hop, 16, 8, 4); });
  },
  mikrofon(c, t) {
    shape(c, '#3c4a63', (p) => { p.roundRect(-10, 28, 20, 22, 5); });
    shape(c, '#c9d3e6', (p) => { p.arc(0, 0, 35, 0, 7); });
    c.save(); c.beginPath(); c.arc(0, 0, 33, 0, 7); c.clip();
    c.strokeStyle = '#9aa5b8'; c.lineWidth = 2;
    c.beginPath(); for (let n = -40; n <= 40; n += 9) { c.moveTo(n, -40); c.lineTo(n + 40, 40); c.moveTo(n, 40); c.lineTo(n + 40, -40); } c.stroke();
    c.restore();
    shape(c, '#ff4fa0', (p) => { p.roundRect(-36, -4, 72, 8, 4); });
    for (let n = 0; n < 3; n++) {   // şarkı söylerken çıkan ses halkaları
      const wave = (t * 1.5 + n / 3) % 1;
      c.save(); c.globalAlpha *= 1 - wave; c.strokeStyle = '#ff4fa0'; c.lineWidth = 3;
      c.beginPath(); c.arc(0, 0, 40 + wave * 16, -0.9, -0.3); c.stroke();
      c.restore();
    }
  },
  kaykay(c, t) {
    for (const [x, y] of [[-30, -34], [30, -34], [-30, 28], [30, 28]]) {   // dönen tekerlekler
      shape(c, '#ffd21f', (p) => { p.arc(x, y, 10, 0, 7); });
      c.strokeStyle = INK; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x + Math.cos(t * 12) * 8, y + Math.sin(t * 12) * 8); c.lineTo(x - Math.cos(t * 12) * 8, y - Math.sin(t * 12) * 8); c.stroke();
    }
    shape(c, '#16a34a', (p) => { p.roundRect(-26, -52, 52, 98, 26); });
    c.fillStyle = '#ffe14d';
    c.beginPath(); c.moveTo(-6, 30); c.lineTo(8, 22); c.lineTo(2, 30); c.lineTo(10, 30); c.lineTo(-4, 40); c.lineTo(0, 33); c.lineTo(-8, 33); c.fill();
  },
  yoyo(c, t) {
    c.strokeStyle = INK; c.lineWidth = 2.5;   // ipi sallanır
    c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(Math.sin(t * 4) * 10, -46, 0, -58); c.stroke();
    shape(c, '#fff', (p) => { p.arc(0, -58, 4, 0, 7); });
    shape(c, '#ff3d4f', (p) => { p.arc(0, 2, 36, 0, 7); });
    shape(c, '#ff8fa8', (p) => { p.arc(0, 2, 26, 0, 7); });
    c.strokeStyle = '#fff'; c.lineWidth = 3;
    for (let n = 0; n < 3; n++) { const a = t * 3 + n * 2.1; c.beginPath(); c.arc(0, 2, 31, a, a + 0.6); c.stroke(); }
  },
  sabun(c, t) {
    shape(c, '#ff9fd0', (p) => { p.roundRect(-38, -24, 76, 58, 22); });
    c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-20, -15, 10, 4, -0.2, 0, 7); c.fill();
    for (let n = 0; n < 4; n++) {   // yükselip patlayan köpükler
      const rise = (t * 0.6 + n * 0.25) % 1, x = -30 + n * 20 + Math.sin(t * 3 + n) * 4, y = -26 - rise * 34;
      c.save(); c.globalAlpha *= 1 - rise * 0.8;
      c.fillStyle = 'rgba(200,240,255,.6)'; c.strokeStyle = '#4aa8ff'; c.lineWidth = 2;
      c.beginPath(); c.arc(x, y, 4 + n % 2 * 3 + rise * 3, 0, 7); c.fill(); c.stroke();
      c.restore();
    }
  },
  // ---------- Çocuğun tasarladıkları (t: animasyon zamanı) ----------
  roket(c, t) {
    const long = 60 + Math.sin(t * 30) * 5;
    for (const [color, w, y] of [['#ff7a00', 15, long], ['#ffe14d', 8, long - 9]]) { c.fillStyle = color; c.beginPath(); c.moveTo(-w, 34); c.lineTo(w, 34); c.lineTo(0, y); c.fill(); }
    for (const side of [-1, 1]) shape(c, '#3d8bff', (p) => { p.moveTo(side * 24, -2); p.quadraticCurveTo(side * 48, 10, side * 46, 40); p.lineTo(side * 20, 28); p.closePath(); });
    shape(c, '#ff3d4f', (p) => { p.moveTo(0, -56); p.quadraticCurveTo(38, -24, 28, 20); p.lineTo(20, 36); p.lineTo(-20, 36); p.lineTo(-28, 20); p.quadraticCurveTo(-38, -24, 0, -56); });
    shape(c, '#ffe14d', (p) => { p.moveTo(0, -56); p.quadraticCurveTo(15, -43, 22, -29); p.quadraticCurveTo(0, -22, -22, -29); p.quadraticCurveTo(-15, -43, 0, -56); });
    c.fillStyle = '#fff'; c.fillRect(-23, 26, 46, 5);
  },
  patlamis(c, t) {
    for (let n = 0; n < 5; n++) {   // çevresinde sıçrayan taneler
      const a = n * 1.257 + t, r = 50 + Math.sin(t * 5 + n) * 4;
      shape(c, '#ffc021', (p) => { p.ellipse(Math.cos(a) * r, Math.sin(a) * r * 0.9, 5, 4, a, 0, 7); });
    }
    const puffs = [[-23, -18, 17], [2, -27, 19], [25, -15, 16], [29, 8, 15], [14, 24, 16], [-13, 24, 16], [-29, 6, 16]];
    for (const [x, y, r] of puffs) shape(c, '#fff8dc', (p) => { p.arc(x, y, r, 0, 7); });
    c.fillStyle = '#fff8dc'; c.beginPath(); c.ellipse(0, 2, 33, 27, 0, 0, 7); c.fill();
    c.fillStyle = '#ffd35c';
    for (const [x, y] of [[-27, -20], [4, -33], [30, 10], [-27, 13]]) { c.beginPath(); c.ellipse(x, y, 6, 4, 0.5, 0, 7); c.fill(); }
  },
  ucandavul(c, t) {
    shape(c, '#3d8bff', (p) => { p.roundRect(-36, -22, 72, 58, 8); });
    c.strokeStyle = '#fff'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-33, 32); c.lineTo(-22, 12); c.lineTo(-11, 32); c.moveTo(11, 32); c.lineTo(22, 12); c.lineTo(33, 32); c.stroke();
    shape(c, '#fff6d6', (p) => { p.ellipse(0, -22, 36, 9, 0, 0, 7); });
    for (const side of [-1, 1]) {   // tokmaklar kimse tutmadan havada vurur
      c.save(); c.translate(side * 34, -46 + Math.sin(t * 10 + side * 1.5) * 6); c.rotate(side * -0.5);
      shape(c, '#c9823a', (p) => { p.roundRect(-3, -14, 6, 26, 3); });
      shape(c, '#ff5a36', (p) => { p.arc(0, 14, 8, 0, 7); });
      c.restore();
    }
  },
  sandalye(c) {
    for (const side of [-1, 1]) {
      shape(c, '#a65f2b', (p) => { p.roundRect(side * 19 - 4, 26, 8, 22, 3); });
      shape(c, '#a65f2b', (p) => { p.roundRect(side * 34 - 4, 26, 8, 28, 3); });
      shape(c, '#c9823a', (p) => { p.roundRect(side * 31 - 5, -52, 10, 80, 5); });
    }
    shape(c, '#e0a052', (p) => { p.roundRect(-30, -46, 60, 15, 5); });
    shape(c, '#e0a052', (p) => { p.roundRect(-30, -24, 60, 50, 6); });
    shape(c, '#3ccf5a', (p) => { p.roundRect(-43, 25, 86, 12, 6); });
  },
  televizyon(c, t) {
    for (const side of [-1, 1]) {
      c.save(); c.scale(side, 1); c.translate(34, -4); c.rotate(Math.sin(t * 9) * 0.3 - 0.1);
      shape(c, '#fff', (p) => { p.moveTo(0, -10); p.quadraticCurveTo(14, -38, 32, -36); p.quadraticCurveTo(34, -24, 27, -18); p.quadraticCurveTo(32, -10, 22, -4); p.quadraticCurveTo(24, 5, 0, 12); p.closePath(); });
      c.restore();
    }
    shape(c, '#3c4a63', (p) => { p.roundRect(-20, 34, 40, 8, 4); });
    shape(c, '#3c4a63', (p) => { p.roundRect(-41, -32, 82, 66, 8); });
    shape(c, '#8fe3ff', (p) => { p.roundRect(-34, -25, 68, 52, 5); });
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(22, -20); c.lineTo(28, -20); c.moveTo(-29, 14); c.lineTo(-29, 21); c.stroke();
  },
  hali(c, t) {
    // Kenarları tırtıl gibi dalgalanır.
    const wave = (x) => Math.sin(x * 0.09 + t * 6) * 5 * Math.abs(x) / 50;
    const rug = (left, right, top, bottom) => (p) => {
      for (let x = left; x <= right; x += 4) p.lineTo(x, top + wave(x));
      for (let x = right; x >= left; x -= 4) p.lineTo(x, bottom + wave(x));
      p.closePath();
    };
    c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round';
    for (const side of [-1, 1]) for (let y = -20; y <= 28; y += 8) { c.beginPath(); c.moveTo(side * 48, y + wave(side * 48)); c.lineTo(side * 57, y + wave(side * 57)); c.stroke(); }
    shape(c, '#d8334a', rug(-48, 48, -26, 33));
    for (const side of [-1, 1]) {
      shape(c, '#ffd21f', side < 0 ? rug(-44, -36, -26, 33) : rug(36, 44, -26, 33));
      shape(c, '#35c6b4', (p) => { p.moveTo(side * 31, 8); p.lineTo(side * 35, 16); p.lineTo(side * 31, 24); p.lineTo(side * 27, 16); p.closePath(); });
    }
    shape(c, '#ffd21f', (p) => { p.moveTo(0, -24); p.lineTo(7, -19); p.lineTo(0, -14); p.lineTo(-7, -19); p.closePath(); });
  },
  koltuk(c, t) {
    const drift = Math.sin(t * 4) * 2;
    // Kopan parçalar gövdenin çevresinde süzülür.
    for (const [x, y, a] of [[-40, -38, 0.4], [43, -30, -0.5], [46, 38, 0.8]]) { c.save(); c.translate(x, y + drift); c.rotate(a + drift * 0.05); shape(c, '#b65cff', (p) => { p.moveTo(-7, -6); p.lineTo(6, -8); p.lineTo(8, 5); p.lineTo(-4, 7); p.closePath(); }); c.restore(); }
    c.strokeStyle = INK; c.lineWidth = 3.5;   // fırlayan yay
    c.beginPath(); c.moveTo(13, -36); for (let n = 1; n <= 5; n++) c.lineTo(13 + (n % 2 ? 7 : -3), -36 - n * 4); c.stroke();
    shape(c, '#b65cff', (p) => { p.moveTo(-31, 28); p.lineTo(-31, -26); p.quadraticCurveTo(-29, -42, -12, -42); p.lineTo(-4, -33); p.lineTo(3, -42); p.lineTo(9, -34); p.lineTo(18, -41); p.quadraticCurveTo(31, -38, 31, -24); p.lineTo(31, 28); p.closePath(); });
    shape(c, '#d29bff', (p) => { p.roundRect(-27, 23, 54, 14, 5); });
    for (const side of [-1, 1]) { c.save(); c.translate(side * (39 + drift * 0.5), 14); c.rotate(side * 0.16); shape(c, '#9a3fe6', (p) => { p.roundRect(-8, -20, 16, 43, 8); }); c.restore(); }
    c.strokeStyle = INK; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-4, -33); c.lineTo(-9, -26); c.lineTo(-2, -21); c.lineTo(-6, -15); c.stroke();
    for (const [x, y] of [[-22, -31], [-16, -35]]) shape(c, '#fff', (p) => { p.arc(x, y, 5, 0, 7); });
  },
  dusunensaat(c, t) {
    for (const [x, y, r] of [[25, -33, 3.5], [32, -41, 5]]) shape(c, '#fff', (p) => { p.arc(x, y, r, 0, 7); });
    shape(c, '#fff', (p) => { p.ellipse(44, -55, 15, 12, 0, 0, 7); });
    c.fillStyle = INK;   // düşünce balonunda sırayla beliren noktalar
    for (let n = 0; n < 3; n++) { c.beginPath(); c.arc(37 + n * 7, -55, Math.floor(t * 2) % 3 === n ? 3 : 1.8, 0, 7); c.fill(); }
    shape(c, '#22b8a6', (p) => { p.arc(-3, 2, 37, 0, 7); });
    shape(c, '#fffdf2', (p) => { p.arc(-3, 2, 30, 0, 7); });
    c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); for (const [x, y] of [[-3, -24], [-3, 28]]) { c.moveTo(x, y - 2); c.lineTo(x, y + 2); }
    c.moveTo(-3, -14); c.lineTo(8, -22); c.stroke();
    shape(c, '#ffc021', (p) => { p.roundRect(10, 22, 24, 11, 5); });   // çenesindeki eli
    shape(c, '#ffc021', (p) => { p.arc(12, 25, 7, 0, 7); });
  },
  mutfakrobotu(c, t) {
    // Altındaki matkap döner.
    const drill = (p) => { p.moveTo(-15, 32); p.lineTo(15, 32); p.lineTo(0, 64); p.closePath(); };
    shape(c, '#c9d3e6', drill);
    c.save(); c.beginPath(); drill(c); c.clip(); c.strokeStyle = INK; c.lineWidth = 3;
    for (let n = -1; n < 5; n++) { const y = 30 + n * 8 + (t * 40) % 8; c.beginPath(); c.moveTo(-16, y); c.lineTo(16, y + 7); c.stroke(); }
    c.restore();
    shape(c, '#e6263c', (p) => { p.roundRect(-9, -56, 18, 9, 4); });
    shape(c, 'rgba(200,240,255,.95)', (p) => { p.moveTo(-31, -46); p.lineTo(31, -46); p.lineTo(25, -15); p.lineTo(-25, -15); p.closePath(); });
    c.fillStyle = '#ff8a1f'; for (const [x, y] of [[-14, -24], [2, -27], [15, -23]]) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
    shape(c, '#ff5a6e', (p) => { p.roundRect(-34, -50, 68, 8, 4); });
    shape(c, '#ff5a6e', (p) => { p.roundRect(-35, -18, 70, 53, 12); });
    for (const side of [-1, 1]) shape(c, '#ffe14d', (p) => { p.arc(side * 25, 22, 5, 0, 7); });
  },
  damacana(c, t) {
    shape(c, '#2667ff', (p) => { p.roundRect(-13, -56, 26, 12, 4); });
    shape(c, '#8fd4ff', (p) => { p.moveTo(-10, -44); p.lineTo(10, -44); p.quadraticCurveTo(12, -36, 24, -33); p.quadraticCurveTo(35, -30, 35, -18); p.lineTo(35, 30); p.quadraticCurveTo(35, 38, 27, 38); p.lineTo(-27, 38); p.quadraticCurveTo(-35, 38, -35, 30); p.lineTo(-35, -18); p.quadraticCurveTo(-35, -30, -24, -33); p.quadraticCurveTo(-12, -36, -10, -44); p.closePath(); });
    c.strokeStyle = '#4aa8ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(-32, 27); c.lineTo(32, 27); c.stroke();
    for (const [x, y, a] of [[20, -25, 0.5], [-24, 19, -0.6]]) {   // yara bantları
      c.save(); c.translate(x, y); c.rotate(a);
      for (const turn of [0, Math.PI / 2]) { c.rotate(turn); shape(c, '#ffd9a8', (p) => { p.roundRect(-12, -4, 24, 8, 4); }); }
      c.restore();
    }
    const fall = (t * 0.8) % 1;   // yarasından damlayan su
    shape(c, '#4aa8ff', (p) => { const y = 18 + fall * 26; p.moveTo(42, y - 8); p.quadraticCurveTo(50, y + 5, 42, y + 5); p.quadraticCurveTo(34, y + 5, 42, y - 8); });
  },
};

/** Kahramana özgü sabit bir sayı: göz kırpması ve sesi her kahramanda farklı olsun diye. */
function heroSeed(hero) {
  let seed = 0;
  for (const letter of hero.id ?? hero.name) seed = (seed * 31 + letter.charCodeAt(0)) % 9973;
  return seed;
}

/** Sevinen kahramanın çevresinde dönen yıldızlar. */
function drawCheerStars(c, t) {
  const colors = ['#ffd21f', '#ff4fa0', '#35c6b4', '#ff7a00'];
  for (let n = 0; n < 4; n++) {
    const a = t * 2.5 + n * Math.PI / 2, r = 7 + Math.sin(t * 8 + n) * 2;
    const x = Math.cos(a) * 56, y = Math.sin(a) * 44 - 6;
    shape(c, colors[n], (p) => {
      for (let k = 0; k < 10; k++) {
        const b = k * Math.PI / 5 - Math.PI / 2, d = k % 2 ? r * 0.45 : r;
        p.lineTo(x + Math.cos(b) * d, y + Math.sin(b) * d);
      }
      p.closePath();
    });
  }
}

/** @param t animasyon zamanı (saniye)  @param mood 'happy' | 'ouch' | 'cheer'  @param stride koşarken adım (-1..1) */
function drawHero(c, hero, x, y, size, t = 0, mood = 'happy', stride = 0) {
  const seed = heroSeed(hero), cheer = mood === 'cheer';
  c.save();
  c.translate(x, y);
  c.scale(size / 100, size / 100);
  if (cheer) {   // sevinçten zıplar ve sallanır
    c.translate(0, -Math.abs(Math.sin(t * 9)) * 10);
    c.rotate(Math.sin(t * 9) * 0.12);
  }
  if (hero.photo) {
    c.rotate(stride * 0.08);
    drawPhoto(c, hero);
    if (cheer) drawCheerStars(c, t);
    c.restore();
    return;
  }
  if (hero.fly) c.translate(0, -9 + Math.sin(t * 4) * 5);   // havada süzülür
  else if (!stride) {   // dururken nefes alır: ayakları yerde kalır, gövdesi hafifçe uzayıp kısalır
    const breath = Math.sin(t * 3 + seed) * 0.025;
    c.translate(0, 45); c.scale(1 + breath, 1 - breath); c.translate(0, -45);
  }
  // Pelerin
  const wave = Math.sin(t * 6) * 5;
  shape(c, hero.cape, (p) => {
    p.moveTo(-22, -10); p.lineTo(22, -10);
    p.quadraticCurveTo(40, 15, 42 + wave, 42);
    p.quadraticCurveTo(0, 32, -42 + wave, 42);
    p.quadraticCurveTo(-40, 15, -22, -10);
  });
  // Bacaklar; uçanların bacağı yoktur, altlarında rüzgâr çizgileri vardır
  c.strokeStyle = hero.fly ? '#6fb4ff' : INK; c.lineWidth = hero.fly ? 4 : 6; c.lineCap = 'round';
  c.beginPath();
  if (hero.fly) for (const x of [-24, 0, 24]) { const y = 53 + Math.sin(t * 9 + x) * 3; c.moveTo(x, y); c.lineTo(x, y + 8); }
  else { c.moveTo(-11, 32); c.lineTo(-12 + stride * 14, 45 - Math.max(0, stride) * 5); c.moveTo(11, 32); c.lineTo(12 - stride * 14, 45 + Math.min(0, stride) * 5); }
  c.stroke();
  BODIES[hero.id](c, t);
  // Maske ve gözler: arada bir göz kırpar ve etrafa bakınır; sevinince gözleri gülümser (^^)
  shape(c, hero.mask, (p) => { p.roundRect(-25, -13, 50, 20, 10); });
  const blink = t > 0 && mood === 'happy' && (t + seed % 7) % 3.4 < 0.14;
  const look = Math.sin(t * 0.8 + seed) * 2.2;
  c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = 'round';   // beyaz çizgi her maske renginde görünür
  for (const side of [-1, 1]) {
    c.fillStyle = '#fff';
    if (cheer) {
      c.beginPath(); c.arc(side * 11, 1, 6, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke();
    } else if (blink) {
      c.beginPath(); c.moveTo(side * 11 - 6, -3); c.lineTo(side * 11 + 6, -3); c.stroke();
    } else {
      c.beginPath(); c.ellipse(side * 11, -3, 8, 7.5, 0, 0, 7); c.fill();
      c.fillStyle = INK;
      c.beginPath(); c.arc(side * 10 + look, -2, 3.6, 0, 7); c.fill();
    }
  }
  // Ağız
  if (cheer) {   // kocaman açık gülüş
    shape(c, '#c4314b', (p) => { p.arc(0, 11, 11, 0, Math.PI); p.closePath(); });
    c.fillStyle = '#ff8fa8'; c.beginPath(); c.ellipse(0, 18, 5, 3, 0, 0, 7); c.fill();
  } else {
    c.beginPath();
    if (mood === 'ouch') c.arc(0, 21, 5, 0, 7);
    else c.arc(0, 11, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
  }
  if (cheer) drawCheerStars(c, t);
  c.restore();
}

const VILLAINS = {
  // Kokuş Çorap
  corap(c) {
    shape(c, '#7fb83a', (p) => {
      p.moveTo(-18, -38); p.lineTo(14, -38); p.lineTo(14, 8);
      p.quadraticCurveTo(36, 10, 36, 26); p.quadraticCurveTo(34, 38, 18, 38);
      p.lineTo(-6, 38); p.quadraticCurveTo(-20, 36, -18, 18); p.closePath();
    });
    shape(c, '#4c7a1b', (p) => { p.roundRect(-22, -42, 40, 12, 4); });
  },
  // Küflü Peynir
  peynir(c) {
    shape(c, '#c5b83a', (p) => { p.moveTo(-38, 30); p.lineTo(-30, -26); p.lineTo(38, 8); p.lineTo(38, 30); p.closePath(); });
    c.fillStyle = '#5d8a3c';
    for (const [x, y, r] of [[26, 20, 6], [-28, 20, 5], [10, 24, 4]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  },
};

// Homur Bulut
VILLAINS.bulut = (c) => {
  shape(c, '#ffd21f', (p) => { p.moveTo(-8, 18); p.lineTo(12, 18); p.lineTo(4, 30); p.lineTo(14, 30); p.lineTo(-8, 48); p.lineTo(-2, 33); p.lineTo(-12, 33); p.closePath(); });
  shape(c, '#7c6aa8', (p) => { p.arc(-24, 6, 17, 0.5 * Math.PI, 1.4 * Math.PI); p.arc(-4, -14, 22, 1.1 * Math.PI, 1.8 * Math.PI); p.arc(25, 3, 20, 1.5 * Math.PI, 0.5 * Math.PI); p.closePath(); });
};

// Vızır Sinek
VILLAINS.sinek = (c) => {
  for (const side of [-1, 1]) shape(c, 'rgba(225,245,255,.9)', (p) => { p.ellipse(-4 + side * 16, -26, 10, 20, side * 0.6, 0, 7); });
  shape(c, '#ff8a1f', (p) => { p.ellipse(0, 6, 36, 25, 0, 0, 7); });
  c.fillStyle = INK;
  for (const x of [14, 24]) c.fillRect(x, -9, 5, 30);
};

// Yuvarlak Lahana
VILLAINS.lahana = (c) => {
  shape(c, '#6fcf5f', (p) => { p.arc(0, 2, 37, 0, 7); });
  c.strokeStyle = '#d9ffc2'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(30, -14); c.quadraticCurveTo(14, 4, 26, 24); c.moveTo(-31, -8); c.quadraticCurveTo(-24, 10, -28, 20); c.stroke();
  shape(c, '#3f9e3a', (p) => { p.ellipse(8, -36, 14, 7, -0.4, 0, 7); });
};

// Acı Biber: çok hızlı gelir
VILLAINS.biber = (c, t) => {
  for (const [color, k] of [['#ff9a1f', 1], ['#ffe14d', 0.55]]) { c.fillStyle = color; c.beginPath(); c.moveTo(-20 * k, -30); c.lineTo(0, -30 - (28 + Math.sin(t * 25) * 5) * k); c.lineTo(20 * k, -30); c.fill(); }
  shape(c, '#e6263c', (p) => { p.moveTo(-27, -28); p.quadraticCurveTo(0, -42, 27, -28); p.quadraticCurveTo(34, 12, 14, 32); p.quadraticCurveTo(6, 44, -8, 46); p.quadraticCurveTo(0, 36, -12, 28); p.quadraticCurveTo(-34, 8, -27, -28); });
  shape(c, '#3f9e3a', (p) => { p.ellipse(0, -31, 20, 7, 0, 0, 7); });
};

// Böö Hayalet: bir görünür bir kaybolur
VILLAINS.hayalet = (c) => {
  shape(c, '#e9e2ff', (p) => { p.moveTo(-32, 38); p.lineTo(-32, -8); p.arc(0, -8, 32, Math.PI, 0); p.lineTo(32, 38); p.lineTo(21, 28); p.lineTo(11, 40); p.lineTo(0, 28); p.lineTo(-11, 40); p.lineTo(-21, 28); p.closePath(); });
};

// Vıcık Sakız: çarparsa ayağa yapışır, yerde zıplar
VILLAINS.sakiz = (c) => {
  shape(c, '#ff6fc0', (p) => { p.moveTo(-36, 4); p.bezierCurveTo(-42, -40, 42, -46, 37, 2); p.quadraticCurveTo(42, 34, 26, 32); p.quadraticCurveTo(20, 48, 11, 34); p.quadraticCurveTo(0, 30, -8, 36); p.quadraticCurveTo(-18, 46, -22, 32); p.quadraticCurveTo(-40, 32, -36, 4); });
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-19, -22, 8, 4, -0.6, 0, 7); c.fill();
};

// Hüpür Süpürge: kahramanı kovalar
VILLAINS.supurge = (c) => {
  c.beginPath(); c.moveTo(18, -24); c.quadraticCurveTo(56, -50, 46, 22); c.strokeStyle = INK; c.lineWidth = 13; c.stroke(); c.strokeStyle = '#8fa0bd'; c.lineWidth = 7; c.stroke();
  shape(c, '#3c4a63', (p) => { p.moveTo(38, 20); p.lineTo(54, 20); p.lineTo(60, 38); p.lineTo(32, 38); p.closePath(); });
  for (const x of [-20, 16]) shape(c, '#3c4a63', (p) => { p.arc(x, 33, 8, 0, 7); });
  shape(c, '#ff8a1f', (p) => { p.roundRect(-36, -32, 66, 64, 22); });
};
const VILLAIN_LOOKS = Object.keys(VILLAINS);
// Yüzü ortada olanlar; ötekilerin yüzü biraz soldadır.
const FACE_X = { corap: -2, biber: 0, hayalet: 0, sakiz: 0, supurge: -3, kral: 0, kabak: 0, kabakcik: 0, cekirdek: 0 };

// Küf Kral: Topla modunun patronu. Rastgele kötülere karışmasın diye listeden sonra eklenir.
VILLAINS.kral = (c, t) => {
  for (const side of [-1, 1]) shape(c, '#6f9e3c', (p) => { p.arc(side * 40, 14 + Math.sin(t * 6 + side) * 4, 10, 0, 7); });
  shape(c, '#8fbf4d', (p) => { for (let n = 0; n <= 40; n++) { const a = n * Math.PI / 20, r = 37 + Math.sin(a * 7 + t * 2) * 3; p.lineTo(Math.cos(a) * r, 4 + Math.sin(a) * r); } p.closePath(); });
  c.fillStyle = '#5d8a3c';
  for (const [x, y, r] of [[-25, 14, 5], [26, 10, 6], [-13, 32, 4], [16, 30, 5]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  shape(c, '#ffd21f', (p) => { p.moveTo(-24, -24); p.lineTo(-30, -52); p.lineTo(-13, -38); p.lineTo(0, -58); p.lineTo(13, -38); p.lineTo(30, -52); p.lineTo(24, -24); p.quadraticCurveTo(0, -32, -24, -24); p.closePath(); });
};

// Hırçın Kabak: Atla modunun patronu; kabakçık yuvarlar, çekirdek fırlatır (game.js: bossAttack).
VILLAINS.kabak = (c, t) => {
  shape(c, '#3f9e3a', (p) => { p.ellipse(20, -42, 16, 8, -0.5, 0, 7); });   // yaprak
  shape(c, '#7a5230', (p) => { p.roundRect(-6, -52, 12, 18, 4); });         // sap
  shape(c, '#ff8a1f', (p) => { p.ellipse(0, 2, 46, 38, 0, 0, 7); });
  c.strokeStyle = '#d9650f'; c.lineWidth = 4;
  for (const x of [-24, 0, 24]) { c.beginPath(); c.ellipse(x * 0.8, 2, 10 + Math.abs(x) * 0.3, 34, 0, 0.6 * Math.PI, 1.4 * Math.PI, x > 0); c.stroke(); }
  for (const side of [-1, 1]) shape(c, '#ff8a1f', (p) => { p.arc(side * 50, 14 + Math.sin(t * 7 + side) * 5, 9, 0, 7); });   // yumruklar
};
VILLAINS.kabakcik = (c, t) => {
  c.rotate(-t * 6);   // yuvarlanır
  shape(c, '#ff9d3a', (p) => { p.arc(0, 2, 36, 0, 7); });
  c.strokeStyle = '#d9650f'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(0, -32); c.lineTo(0, 36); c.stroke();
  shape(c, '#3f9e3a', (p) => { p.roundRect(-5, -44, 10, 14, 3); });
  c.rotate(t * 6);
};
VILLAINS.cekirdek = (c) => {
  shape(c, '#f3e2b3', (p) => { p.ellipse(0, 2, 40, 26, 0, 0, 7); });
  c.strokeStyle = '#6b5a3a'; c.lineWidth = 4;
  for (const y of [-12, 16]) { c.beginPath(); c.moveTo(-30, y); c.quadraticCurveTo(0, y + (y < 0 ? -6 : 6), 30, y); c.stroke(); }
};

// Büyük engeller. (0, 0) engelin yere değdiği orta noktadır, 100 birim bir kahraman boyudur.
const OBSTACLES = {
  // Makarna Perdesi: yukarıdan sarkar, altından eğilerek geçilir. top: ekranın üst kenarı
  perde(c, t, top) {
    c.lineCap = 'round';
    for (const [color, width] of [[INK, 14], ['#ffd35c', 8]]) {
      c.strokeStyle = color; c.lineWidth = width;
      for (let n = -2; n <= 2; n++) {
        c.beginPath(); c.moveTo(n * 14, top);
        for (let y = top; y < -70; y += 10) c.lineTo(n * 14 + Math.sin(y * 0.05 + t * 3 + n) * 4, y);
        c.stroke();
      }
    }
    shape(c, '#c9683a', (p) => { p.arc(0, -94, 28, 0, 7); });
    c.translate(0, -94);
    drawAngryFace(c, 0);
  },
  // Kutu Kulesi: üstünden atlanır veya uçulur
  kule(c) {
    ['#e0a052', '#c9823a'].forEach((color, n) => {
      const x = -32 + n * 6, y = -58 - n * 56;
      shape(c, color, (p) => { p.roundRect(x, y, 58, 58, 5); });
      c.fillStyle = '#ffe8b0';
      c.fillRect(x + 23, y + 2, 12, 12);
    });
    c.translate(3, -84);
    drawAngryFace(c, 0);
  },
  // Yapışkan Reçel: uzun birikinti, zıplayıp jetpack ile geçilir
  recel(c, t) {
    shape(c, '#c2185b', (p) => { p.ellipse(0, 5, 108, 15, 0, 0, 7); });
    c.fillStyle = '#ff6fa8';
    for (let n = 0; n < 5; n++) { c.beginPath(); c.arc(-76 + n * 38, 3 - Math.abs(Math.sin(t * 2 + n)) * 8, 6, 0, 7); c.fill(); }
    c.translate(0, -4);
    c.scale(0.8, 0.8);
    drawAngryFace(c, 0);
  },
};

// Dişli Kapı: altta ve üstte çene, aradan jetpack ile geçilir. item.gap: boşluğun altı ve üstü (kahraman boyu)
OBSTACLES.kapi = (c, t, top, item) => {
  const w = item.half * 100 - 8, low = -item.gap[0] * 100, high = -item.gap[1] * 100;
  const count = Math.round(w / 16), step = (w * 2) / count;
  const jaw = (from, edge, dir) => {
    shape(c, '#fff', (p) => { p.moveTo(-w, edge - dir * 16); for (let n = 0; n < count; n++) { p.lineTo(-w + (n + 0.5) * step, edge); p.lineTo(-w + (n + 1) * step, edge - dir * 16); } p.closePath(); });
    shape(c, '#8a4fe0', (p) => { p.roundRect(-w - 5, Math.min(from, edge - dir * 16), w * 2 + 10, Math.abs(edge - dir * 16 - from), 8); });
  };
  jaw(Math.min(top, high - 30), high, 1);
  jaw(4, low, -1);
  c.translate(0, low / 2 + 8);
  drawAngryFace(c, 0);
};

function drawObstacle(c, look, x, ground, size, t, item) {
  c.save();
  c.translate(x, ground);
  c.scale(size / 100, size / 100);
  OBSTACLES[look](c, t, (-ground * 100) / size - 20, item);
  c.restore();
}

/** Kahramanın sırtındaki jetpack. flame: alev açık mı */
function drawJetpack(c, x, y, size, t, flame) {
  c.save();
  c.translate(x, y);
  c.scale(size / 100, size / 100);
  for (const px of [-56, -40]) {
    if (flame) {
      const long = 30 + Math.sin(t * 50 + px) * 8;
      for (const [color, part] of [['#ff7a00', 1], ['#ffe14d', 0.55]]) {
        c.fillStyle = color;
        c.beginPath(); c.moveTo(px - 7 * part, 26); c.lineTo(px + 7 * part, 26); c.lineTo(px, 26 + long * part); c.fill();
      }
    }
    shape(c, '#5b6b8c', (p) => { p.roundRect(px - 5, 18, 10, 9, 2); });
    shape(c, '#e8edf7', (p) => { p.roundRect(px - 8, -20, 16, 40, 7); });
    shape(c, '#ff3d4f', (p) => { p.arc(px, -14, 8, Math.PI, 0); p.closePath(); });
  }
  c.restore();
}

function drawVillain(c, kind, x, y, size, t) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.sin(t * 5) * 0.15);
  c.scale(size / 100, size / 100);
  VILLAINS[kind](c, t);
  drawAngryFace(c, FACE_X[kind] ?? -10);
  c.restore();
}

function drawAngryFace(c, ox) {
  for (const side of [-1, 1]) {
    c.fillStyle = '#fff'; c.beginPath(); c.arc(ox + side * 9, 0, 7, 0, 7); c.fill();
    c.fillStyle = '#c4001a'; c.beginPath(); c.arc(ox + side * 8, 1, 3.5, 0, 7); c.fill();
    c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(ox + side * 16, -12); c.lineTo(ox + side * 3, -6); c.stroke();
  }
  c.beginPath(); c.arc(ox, 21, 8, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke();
}
