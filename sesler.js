// Kahramanların adına uyan sesleri. Ses dosyası yok; hepsi tarayıcıda üretilir.
// Her ses iki parçadan kurulur (zamanlar saniye, yükseklikler Hz):
//   ton(başlangıç, süre, ilk yükseklik, son yükseklik, dalga, güç)   -> düdük, zil, "güm"
//   hisir(başlangıç, süre, ilk yükseklik, son yükseklik, güç)        -> "fış", "çuf", "kırt"
//   tekrar(kaç kere, aralık, (n) => [parçalar])                      -> aynı sesi art arda çalar

const ton = (at, length, from, to = from, type = 'sine', power = 1) => ({ at, length, from, to, type, power });
const hisir = (at, length, from, to = from, power = 1) => ({ at, length, from, to, power, noise: true });
const tekrar = (count, gap, parts) => Array.from({ length: count }, (_, n) => parts(n).map((part) => ({ ...part, at: part.at + n * gap }))).flat();
const notalar = (list, gap, length, type, power) => list.map((hz, n) => ton(n * gap, length, hz, hz, type, power));

// Birkaç kahramanın ortak kullandığı sesler
const gum = (at, power = 1) => [ton(at, 0.28, 210, 75, 'triangle', 1.3 * power), hisir(at, 0.05, 500, 200, 0.6 * power)];
const cin = (at, hz = 1500, length = 0.7) => [ton(at, length, hz, hz, 'sine', 0.7), ton(at, length * 0.6, hz * 2.76, hz * 2.76, 'sine', 0.25)];
const tik = (at, hz = 2200) => [hisir(at, 0.04, hz, hz, 1.2), ton(at, 0.03, hz * 0.6, hz * 0.4, 'square', 0.3)];
const pat = (at, hz = 700) => [ton(at, 0.07, hz, hz * 2, 'sine', 1), hisir(at, 0.04, 1800, 1800, 0.8)];
const blup = (at, hz = 350) => [ton(at, 0.11, hz, hz * 2.3, 'sine', 1)];
const vin = (at, length = 0.6) => [hisir(at, length, 400, 3000, 1.1), ton(at, length, 140, 700, 'sawtooth', 0.35)];

const HERO_SOUNDS = {
  tost: [...tik(0, 1500), ton(0.08, 0.3, 300, 900, 'triangle'), ...cin(0.3, 1400, 0.5)],                     // tost makinesi: çıt, çın!
  kupa: [...vin(0, 0.5), ...cin(0.5, 1900, 0.5)],                                                           // vınn, çın
  ampul: [...tekrar(4, 0.07, () => [ton(0, 0.05, 1800, 400, 'sawtooth', 0.5)]), ...cin(0.32, 2100, 0.5)],   // cız cız, parla!
  kalem: [...tekrar(4, 0.11, (n) => [hisir(0, 0.09, n % 2 ? 2600 : 1900, n % 2 ? 1900 : 2600)]), ...vin(0.48, 0.45)],   // karala, fırla
  buz: [...cin(0, 2400, 0.3), ...cin(0.13, 2900, 0.3), ...cin(0.26, 2600, 0.5)],                            // bardakta şıngırdayan buz
  top: [...tekrar(2, 0.22, () => gum(0)), hisir(0.5, 0.7, 900, 1300, 0.9)],                                 // bom bom, tribün
  simit: [...tekrar(4, 0.1, () => [hisir(0, 0.05, 3200, 1600, 1.2)]), ...notalar([660, 880], 0.12, 0.12, 'triangle', 0.8).map((p) => ({ ...p, at: p.at + 0.45 }))],   // çıtır çıtır, nam
  caydanlik: [...tekrar(5, 0.09, (n) => blup(0, 260 + (n % 3) * 70)), ton(0.4, 0.8, 1300, 2300, 'sine', 0.6), hisir(0.4, 0.8, 4000, 5000, 0.5)],   // fokur fokur, düüüt
  terlik: tekrar(3, 0.2, () => [hisir(0, 0.07, 1100, 600, 1.4), ton(0, 0.06, 320, 160, 'triangle')]),       // şap şap şap
  semsiye: [hisir(0, 0.8, 500, 1600, 1), ...gum(0.65), ton(0.75, 0.5, 110, 80, 'sawtooth', 0.5)],           // rüzgâr ve gök gürültüsü
  kaktus: tekrar(3, 0.16, (n) => [ton(0, 0.14, 500 + n * 200, 900 + n * 250, 'sawtooth', 0.6)]),            // dik dik dik!
  saat: tekrar(14, 0.055, (n) => [ton(0, 0.05, n % 2 ? 1900 : 1500, n % 2 ? 1900 : 1500, 'square', 0.5)]), // zırrrrr
  krampon: [...tekrar(5, 0.09, () => tik(0, 1300)), hisir(0.42, 0.5, 600, 2600, 1.1)],                     // tıkır tıkır, rüzgâr
  davul: [...gum(0), ...gum(0.22), ...gum(0.44, 1.2), ...gum(0.55, 1.2)],                                  // güm, güm, güm güm
  kamera: [...tik(0, 2600), ...tik(0.08, 1800), ton(0.18, 0.45, 2000, 3200, 'sine', 0.4)],                  // şip, şak, flaş
  firca: [...tekrar(2, 0.16, () => [hisir(0, 0.14, 1200, 2400, 0.9)]), ...notalar([523, 587, 659, 784, 880, 1047], 0.07, 0.16, 'triangle', 0.8).map((p) => ({ ...p, at: p.at + 0.3 }))],   // fırça, gökkuşağı
  dondurma: [...notalar([1568, 1319, 1568, 2093], 0.13, 0.25, 'sine', 0.8), hisir(0.45, 0.4, 5000, 3000, 0.4)],   // dondurmacı müziği
  misir: [0, 0.14, 0.2, 0.36, 0.42, 0.5, 0.62].flatMap((at, n) => pat(at, 500 + (n % 3) * 200)),            // pat pat patpat
  fuze: [...tekrar(3, 0.16, () => [ton(0, 0.08, 880, 880, 'square', 0.5)]), ...vin(0.48, 0.8)],             // bip bip bip, vınnn
  ekran: tekrar(6, 0.09, (n) => [hisir(0, 0.07, n % 2 ? 4000 : 2000, 3000, 0.9), ton(0, 0.05, 300 + n * 140, 250, 'sawtooth', 0.4)]),   // cızırt
  gitar: notalar([330, 415, 494, 659, 831], 0.07, 0.6, 'triangle', 0.8),                                    // tıngır
  kitap: [...tekrar(3, 0.17, () => [hisir(0, 0.13, 1500, 3800, 0.9)]), ton(0.55, 0.16, 440, 440, 'sine', 0.8), ton(0.7, 0.3, 660, 660, 'sine', 0.8)],   // sayfalar, "hım!"
  balon: [hisir(0, 0.35, 800, 1800, 0.7), ton(0.4, 0.5, 900, 250, 'sawtooth', 0.5), ...pat(0.95, 600)],     // üfle, pırrrt, pat
  fener: [...tik(0, 1700), ton(0.06, 0.6, 500, 1500, 'sine', 0.8)],                                         // klik, vuuum ışık
  yumurta: [...tekrar(4, 0.09, (n) => [hisir(0, 0.05, 2500 + n * 300, 1200, 1.1)]), ...tekrar(2, 0.14, () => [ton(0.42, 0.1, 1800, 2600, 'sine', 0.7)])],   // çıtır, cik cik
  pizza: [hisir(0, 0.25, 3000, 900, 1), ton(0.3, 0.14, 392, 392, 'triangle'), ton(0.44, 0.14, 523, 523, 'triangle'), ton(0.58, 0.3, 784, 784, 'triangle')],   // dilimle, mamma mia
  canta: [hisir(0, 0.35, 900, 4200, 1), ...tekrar(3, 0.1, (n) => [ton(0.4, 0.08, 260 - n * 40, 160, 'triangle', 1.1)])],   // fermuar, tıka basa
  mum: [...tekrar(6, 0.06, (n) => [hisir(0, 0.05, 700 + (n % 2) * 500, 900, 0.9)]), hisir(0.45, 0.35, 1600, 500, 1)],   // pır pır, üff
  zil: [...cin(0, 1760, 0.5), ...cin(0.16, 2090, 0.5), ...cin(0.32, 1760, 0.8)],                            // çıngır çıngır
  miknatis: [ton(0, 0.6, 130, 520, 'sawtooth', 0.6), ton(0, 0.6, 135, 530, 'sawtooth', 0.5), ...tik(0.6, 1200), ...cin(0.6, 1100, 0.3)],   // vooomm, çat
  pasta: [...notalar([523, 523, 587, 523, 698, 659], 0.15, 0.2, 'triangle', 0.8), hisir(0.95, 0.3, 1600, 600, 0.9)],   // kutlama, mum üfle
  yildiz: notalar([1047, 1319, 1568, 2093, 2637], 0.07, 0.35, 'sine', 0.7),                                 // parıl parıl
  sapka: [...tekrar(2, 0.12, () => gum(0, 0.6)), ...notalar([659, 988, 1319, 1976], 0.06, 0.3, 'sine', 0.8).map((p) => ({ ...p, at: p.at + 0.28 })), hisir(0.28, 0.4, 2000, 6000, 0.5)],   // abrakadabra
  pil: [...tekrar(4, 0.11, (n) => [ton(0, 0.09, 330 * (n + 1), 330 * (n + 1), 'square', 0.45)]), ton(0.48, 0.3, 1760, 1760, 'square', 0.4)],   // şarj doldu
  eldiven: [hisir(0, 0.07, 1400, 900, 1.6), ton(0, 0.08, 420, 220, 'triangle'), ...notalar([784, 1047], 0.1, 0.2, 'triangle', 0.8).map((p) => ({ ...p, at: p.at + 0.18 }))],   // şak! yaşa
  zar: [0, 0.07, 0.13, 0.2, 0.3, 0.43].flatMap((at, n) => tik(at, 2000 - n * 180)).concat(cin(0.6, 1568, 0.4)),   // takır tukur, şans!
  kilit: [...tik(0, 1500), ...tik(0.15, 2300), ton(0.16, 0.12, 700, 1000, 'triangle', 0.8)],                // klik, klik
  kure: [...tekrar(4, 0.15, (n) => [hisir(0, 0.14, 600 + n * 150, 1200 + n * 150, 0.7)]), ...notalar([392, 587, 784], 0.12, 0.25, 'sine', 0.8).map((p) => ({ ...p, at: p.at + 0.55 }))],   // dön dön, keşif
  mantar: tekrar(3, 0.17, (n) => [ton(0, 0.15, 220 + n * 90, 600 + n * 150, 'sine', 1.1)]),                 // boyng boyng
  ucurtma: [hisir(0, 0.5, 500, 1800, 0.9), hisir(0.45, 0.6, 1800, 500, 0.9), ton(0.2, 0.7, 700, 1100, 'sine', 0.35)],   // rüzgârda fuuuş
  cay: [hisir(0, 0.35, 1800, 3000, 0.6), ...tekrar(5, 0.11, (n) => cin(0.35, n % 2 ? 2500 : 2200, 0.16))],  // çay dök, kaşıkla karıştır
  kumbara: [...cin(0, 2300, 0.25), ...cin(0.09, 2700, 0.25), ...cin(0.2, 2100, 0.25), ...cin(0.28, 3000, 0.5)],   // şıngır şıngır
  araba: [...tekrar(2, 0.2, () => [ton(0, 0.15, 440, 440, 'square', 0.5), ton(0, 0.15, 554, 554, 'square', 0.4)]), ton(0.45, 0.5, 100, 260, 'sawtooth', 0.6)],   // düt düt, vırrn
  tren: [...tekrar(4, 0.17, (n) => [hisir(0, 0.12, n % 2 ? 700 : 1100, 500, 1.5)]), ton(0.72, 0.5, 622, 622, 'triangle', 0.8), ton(0.72, 0.5, 784, 784, 'triangle', 0.7)],   // çuf çuf çuf çuf, düüüt
  gemi: [ton(0, 0.7, 165, 155, 'sawtooth', 0.7), ton(0, 0.7, 208, 196, 'sawtooth', 0.5), hisir(0.6, 0.7, 500, 1500, 0.8)],   // vooop, dalga
  robot: [520, 780, 390, 1040, 650].map((hz, n) => ton(n * 0.13, 0.11, hz, hz, 'square', 0.5)),            // bip bop bip
  ay: [...tekrar(2, 0.6, () => [hisir(0, 0.3, 300, 700, 0.8), ton(0.32, 0.25, 900, 600, 'sine', 0.45)])],   // horr, püüf
  tac: [...notalar([523, 659, 784], 0.1, 0.12, 'square', 0.4), ton(0.32, 0.45, 1047, 1047, 'square', 0.4), ...cin(0.35, 2637, 0.6)],   // ta ta ta taa
  hediye: [...tekrar(3, 0.1, () => [hisir(0, 0.08, 2500, 4500, 0.9)]), ...pat(0.36, 800), ...notalar([784, 1047, 1319], 0.09, 0.25, 'triangle', 0.8).map((p) => ({ ...p, at: p.at + 0.42 }))],   // hışır hışır, sürpriz!
  burger: [...tekrar(3, 0.17, (n) => [hisir(0, 0.1, 900 - n * 100, 500, 1.4), ton(0, 0.1, 260, 150, 'triangle', 0.9)]), ton(0.6, 0.25, 180, 320, 'triangle', 1)],   // hapır hupur, gulp
  cizme: tekrar(4, 0.18, (n) => [...blup(0, n % 2 ? 420 : 300), hisir(0, 0.09, 1600, 800, 0.9)]),           // şıp şıp şıp
  kova: [...tekrar(3, 0.18, () => [hisir(0, 0.15, 2200, 3600, 0.8)]), ...tekrar(2, 0.12, () => [ton(0.56, 0.1, 300, 180, 'triangle', 1.1)])],   // kumu kaz, pat pat
  zarf: [hisir(0, 0.2, 1500, 3500, 0.8), ...cin(0.25, 1319, 0.4), ...cin(0.45, 1047, 0.6)],                 // zarf, ding dong
  isik: [ton(0, 0.2, 440, 440, 'square', 0.4), ton(0.28, 0.2, 440, 440, 'square', 0.4), ton(0.56, 0.4, 880, 880, 'square', 0.4)],   // dur, bekle, geç!
  radyo: tekrar(3, 0.28, () => [...gum(0), ...tik(0.14, 3500), hisir(0.14, 0.09, 5000, 5000, 0.7)]),       // dım tıs dım tıs
  yastik: [hisir(0, 0.12, 500, 250, 1.2), ton(0.15, 0.4, 659, 587, 'sine', 0.6), ton(0.5, 0.6, 523, 440, 'sine', 0.6)],   // pof, mışıl mışıl
  kalkan: [...cin(0, 620, 0.9), ...cin(0, 930, 0.7), hisir(0, 0.06, 3000, 2000, 1)],                        // çelik: dannn
  madalya: [...notalar([392, 523, 659], 0.11, 0.14, 'triangle', 0.9), ton(0.35, 0.5, 784, 784, 'triangle', 0.9), ton(0.35, 0.5, 1047, 1047, 'triangle', 0.6)],   // kürsü müziği
  denizalti: [ton(0, 0.5, 1100, 1060, 'sine', 0.9), ...tekrar(6, 0.08, (n) => blup(0.45, 220 + (n % 3) * 90))],   // sonar, fosur fosur
  sut: tekrar(4, 0.15, (n) => [ton(0, 0.12, 420 - n * 30, 210, 'sine', 1.1), ...blup(0.06, 260)]),           // lıkır lıkır
  makas: tekrar(3, 0.19, () => [hisir(0, 0.07, 3500, 5500, 1), ...tik(0.08, 2800)]),                        // kırt kırt kırt
  cetvel: tekrar(9, 0.065, (n) => [ton(0, 0.06, 150 + n * 28, 130 + n * 28, 'sawtooth', 0.9 - n * 0.07)]),  // masada titreyen cetvel: doyyng
  hoparlor: [...gum(0, 1.2), ...gum(0.25, 1.2), ton(0.5, 0.5, 130, 98, 'sawtooth', 0.6), ...gum(0.5, 1.2)], // güm güm güüm
  discfircasi: [...tekrar(6, 0.09, (n) => [hisir(0, 0.08, n % 2 ? 3000 : 2200, n % 2 ? 2200 : 3000, 0.9)]), ...cin(0.6, 2637, 0.6)],   // fırça fırça, parıltı
  bulut: [hisir(0, 0.4, 400, 900, 0.8), ...tekrar(4, 0.11, (n) => [ton(0.4, 0.08, 1300 - (n % 2) * 250, 1700, 'sine', 0.6)])],   // puf, yağmur damlaları
  tencere: [...tekrar(5, 0.1, (n) => blup(0, 200 + (n % 2) * 90)), ...tekrar(3, 0.09, () => cin(0.5, 900, 0.16))],   // fokurda, kapak tıngırda
  mikrofon: [ton(0, 0.18, 523, 587, 'triangle', 1), ton(0.2, 0.18, 659, 698, 'triangle', 1), ton(0.4, 0.5, 784, 830, 'triangle', 1), ton(0.4, 0.5, 1568, 1660, 'sine', 0.3)],   // la la laaa
  kaykay: [hisir(0, 0.6, 700, 1600, 1), ton(0, 0.6, 110, 220, 'sawtooth', 0.45), ...tik(0.62, 1000), ...tik(0.82, 800)],   // vızır, tak tak
  yoyo: [ton(0, 0.35, 900, 300, 'sine', 0.8), ton(0.35, 0.35, 300, 900, 'sine', 0.8), ...tekrar(8, 0.085, () => [hisir(0, 0.05, 2500, 2000, 0.5)])],   // in, çık, fırfır
  sabun: [0, 0.12, 0.2, 0.34, 0.42, 0.55].flatMap((at, n) => blup(at, 450 + (n * 170) % 500)),              // köpük köpük

  // Çocuğun tasarladıkları
  roket: [...tekrar(3, 0.2, () => [ton(0, 0.1, 660, 660, 'square', 0.45)]), hisir(0.6, 1, 300, 2500, 1.4), ton(0.6, 1, 90, 480, 'sawtooth', 0.6)],   // 3, 2, 1, fırla!
  patlamis: [0, 0.09, 0.15, 0.2, 0.31, 0.36, 0.45, 0.5, 0.54, 0.7].flatMap((at, n) => pat(at, 450 + (n % 4) * 180)),   // patır patır
  ucandavul: [...tekrar(5, 0.07, (n) => gum(0, 0.4 + n * 0.1)), ...gum(0.42, 1.2), hisir(0.5, 0.6, 600, 2800, 0.9)],   // trrrampet, uç
  sandalye: [ton(0, 0.3, 350, 620, 'sawtooth', 0.4), ton(0.3, 0.2, 600, 380, 'sawtooth', 0.4), hisir(0.5, 0.6, 500, 2800, 1.1)],   // gıcırt, uç
  televizyon: [hisir(0, 0.3, 3500, 3500, 0.8), ...notalar([659, 784, 1047], 0.1, 0.2, 'square', 0.35).map((p) => ({ ...p, at: p.at + 0.3 })), ...tekrar(3, 0.13, () => [hisir(0.65, 0.1, 400, 900, 1)])],   // karıncalan, yayın, kanat çırp
  hali: tekrar(5, 0.17, (n) => [hisir(0, 0.16, n % 2 ? 900 : 1500, n % 2 ? 1500 : 900, 1)]),                // sürün sürün
  koltuk: [hisir(0, 0.3, 2600, 700, 1.3), ...tekrar(3, 0.14, (n) => [ton(0.3, 0.14, 250 + n * 110, 700 + n * 110, 'triangle', 0.9)])],   // cırt, yaylar boing
  dusunensaat: [...tik(0, 2200), ...tik(0.22, 1500), ...tik(0.44, 2200), ...tik(0.66, 1500), ton(0.84, 0.15, 300, 260, 'triangle', 0.9), ...cin(1.02, 1568, 0.5)],   // tik tak tik tak, hımm, buldum!
  mutfakrobotu: [ton(0, 0.9, 160, 420, 'sawtooth', 0.6), ton(0, 0.9, 168, 431, 'square', 0.3), hisir(0, 0.9, 1200, 3000, 0.8)],   // vırrrrr
  damacana: [0, 0.17, 0.32, 0.5].flatMap((at, n) => [ton(at, 0.16, 170 + n * 25, 400 + n * 30, 'sine', 1.3)]).concat(ton(0.8, 0.3, 700, 420, 'triangle', 0.6)),   // gluk gluk, uf
};

/** Ses tarifini çalar. out: sesin gideceği yer, start: başlama zamanı. */
function playParts(audio, parts, out, start) {
  for (const part of parts) {
    const at = start + part.at, end = at + part.length;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(0.16 * part.power * (part.noise ? 4 : 1), at + Math.min(0.012, part.length / 4));
    gain.gain.exponentialRampToValueAtTime(0.0005, end);
    gain.connect(out);
    let source, pitch;
    if (part.noise) {
      source = audio.createBufferSource();
      source.buffer = noiseBuffer(audio);
      source.loop = true;
      const filter = audio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.2;
      pitch = filter.frequency;
      source.connect(filter).connect(gain);
    } else {
      source = audio.createOscillator();
      source.type = part.type;
      pitch = source.frequency;
      source.connect(gain);
    }
    pitch.setValueAtTime(part.from, at);
    pitch.exponentialRampToValueAtTime(part.to, end);
    source.start(at);
    source.stop(end);
  }
}

// "Hışırtı" seslerinin kaynağı: bir saniyelik rastgele gürültü
let noise;
function noiseBuffer(audio) {
  if (noise) return noise;
  noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
}
