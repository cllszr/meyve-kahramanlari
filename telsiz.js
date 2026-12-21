// ---------- TELSİZ: online odada 🎤 basılı tutulunca ses kaydedilir, bırakınca arkadaşa gider ----------
// Mikrofon ilk dokunuşta izin ister; yalnızca düğme basılıyken kayıt yapılır. Bir süre konuşulmazsa mikrofon kapanır.
// Ses, her cihazda aynı çalsın diye telsiz kalitesinde (8000 Hz, µ-law) kodlanır ve oyunun yolundan parça parça gider.
const VOICE = {
  rate: 8000,     // saniyedeki örnek: telsiz kalitesi
  longest: 8,     // bir konuşma en çok kaç saniye
  shortest: 0.3,  // bundan kısa basışlar gönderilmez
  piece: 6000,    // bir mesajdaki en çok harf (4'ün katı: her parça tek başına çözülür)
  gap: 80,        // parçalar arası milisaniye: yedek yol yığılınca parça düşürebilir
  late: 1500,     // son parçadan bu kadar sonra eksik parça varsa yerine sessizlik konup çalınır
  idle: 20,       // bu kadar saniye konuşulmazsa mikrofon kapanır
};
let mic = null, micAsk = null, voiceOff = false, voiceCount = 0;

const heard = new Map();     // konuşan (4 kişilik odadaki yeri; 2 kişilikte 0) -> gelen ses parçaları
const talkers = new Set();   // şu anda sesi çalanlar

const voiceRoom = () => Boolean(net?.playing || sahaNet?.playing);
/** Ses mesajını odadakilere gönderir. 4 kişilik odada katılanın sesini odayı kuran diğerlerine iletir (sahanet.js). */
function voiceSend(data) {
  if (net?.playing) netSend(data);
  else if (sahaNet?.playing) for (const link of sahaNet.links) sahaSend(link, data);
}

function updateVoice() {
  const show = voiceRoom() && state !== 'menu';
  $('voice').hidden = !show;
  document.body.classList.toggle('sahaVoice', show && Boolean(sahaNet?.playing));   // sahada düğmelerin yeri başka
  if (!show && mic) closeMic();
  $('hear').textContent = voiceOff ? '🔇' : '🔊';
}

async function openMic() {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('mikrofon yok');
  audio ??= new AudioContext();
  audio.resume();
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  const source = audio.createMediaStreamSource(stream);
  const node = audio.createScriptProcessor(4096, 1, 1);
  const silent = audio.createGain();
  silent.gain.value = 0;
  mic = { stream, source, node, silent, chunks: [], recording: false, started: 0 };
  node.onaudioprocess = (event) => {
    if (mic?.recording) mic.chunks.push(new Float32Array(event.inputBuffer.getChannelData(0)));
  };
  source.connect(node).connect(silent).connect(audio.destination);
}
function closeMic() {
  if (!mic) return;
  clearTimeout(mic.idle);
  clearTimeout(mic.limit);
  for (const track of mic.stream.getTracks()) track.stop();
  mic.source.disconnect();
  mic.node.disconnect();
  mic = null;
  $('talk').classList.remove('on');
}

async function startTalk() {
  if (!voiceRoom() || mic?.recording) return;
  if (!mic) {
    // İlk dokunuşta tarayıcı izin sorar; parmak o sırada kalkmış olur, bu yüzden kayıt bir sonraki basışta başlar.
    micAsk ??= openMic().then(() => talkHint('Hazır! 🎤 Basılı tut, konuş'), () => talkHint('Mikrofona izin verilmedi 🙁')).finally(() => { micAsk = null; });
    return;
  }
  clearTimeout(mic.idle);
  mic.chunks = [];
  mic.recording = true;
  mic.started = audio.currentTime;
  mic.limit = setTimeout(stopTalk, VOICE.longest * 1000);
  $('talk').classList.add('on');
}
function stopTalk() {
  if (!mic?.recording) return;
  mic.recording = false;
  clearTimeout(mic.limit);
  $('talk').classList.remove('on');
  mic.idle = setTimeout(closeMic, VOICE.idle * 1000);
  const samples = joinChunks(mic.chunks);
  mic.chunks = [];
  if (samples.length < audio.sampleRate * VOICE.shortest) return;
  const text = encodeVoice(samples, audio.sampleRate);
  const id = ++voiceCount, of = Math.ceil(text.length / VOICE.piece);
  for (let n = 0; n < of; n++) setTimeout(() => voiceSend({ t: 'voice', id, n, of, data: text.slice(n * VOICE.piece, (n + 1) * VOICE.piece) }), n * VOICE.gap);
  burst(W / 2, H * 0.3, '#3d8bff', '📨 Sesin gitti!');
}
function talkHint(text) {
  if (state === 'play') burst(W / 2, H * 0.3, '#3d8bff', text);
  else $('msgText').textContent = text;
}

function joinChunks(chunks) {
  const all = new Float32Array(chunks.reduce((sum, chunk) => sum + chunk.length, 0));
  let at = 0;
  for (const chunk of chunks) { all.set(chunk, at); at += chunk.length; }
  return all;
}

/** Sesi 8000 Hz'e indirir, her örneği bir bayta sığdırır (µ-law) ve yazıya çevirir. */
function encodeVoice(samples, rate) {
  const step = rate / VOICE.rate, bytes = new Uint8Array(Math.floor(samples.length / step));
  for (let i = 0; i < bytes.length; i++) {
    let sum = 0, count = 0;
    for (let k = Math.floor(i * step); k < Math.floor((i + 1) * step); k++) { sum += samples[k]; count++; }
    bytes[i] = toMuLaw(sum / count);
  }
  let text = '';
  for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(text);
}
function toMuLaw(value) {
  const sign = value < 0 ? 0x80 : 0;
  const level = Math.min(32635, Math.abs(value) * 32767) + 132;
  let exponent = 7;
  for (let mask = 0x4000; (level & mask) === 0 && exponent > 0; mask >>= 1) exponent--;
  return ~(sign | (exponent << 4) | ((level >> (exponent + 3)) & 0x0f)) & 0xff;
}
function fromMuLaw(byte) {
  byte = ~byte & 0xff;
  const level = ((((byte & 0x0f) << 3) + 132) << ((byte >> 4) & 7)) - 132;
  return (byte & 0x80 ? -level : level) / 32768;
}

const goodVoice = ({ id, n, of, data }) => Number.isInteger(id) && Number.isInteger(of) && of >= 1 && of <= 24 && Number.isInteger(n) && n >= 0 && n < of
  && typeof data === 'string' && data.length <= VOICE.piece && /^[A-Za-z0-9+/=]*$/.test(data);

/** Arkadaşın sesi parça parça gelir; hepsi gelince çalınır. from: 4 kişilik odada konuşanın yeri. */
function hearVoice(data, from = 0) {
  if (!goodVoice(data)) return;
  const { id, n, of, data: text } = data;
  let voice = heard.get(from);
  if (voice?.id !== id) {
    if (voice?.parts.length) finishVoice(from);   // yarım kalan önceki ses de çalınsın
    heard.set(from, voice = { id, of, parts: [] });
  }
  if (voice.done) return;   // geç kalan parça
  voice.parts[n] = text;
  clearTimeout(voice.timer);
  if (voice.parts.filter((part) => part !== undefined).length < voice.of) voice.timer = setTimeout(finishVoice, VOICE.late, from);
  else finishVoice(from);
}
function forgetVoices() {
  for (const voice of heard.values()) clearTimeout(voice.timer);
  heard.clear();
  talkers.clear();
}
function finishVoice(from) {
  const voice = heard.get(from), { parts, of } = voice;
  clearTimeout(voice.timer);
  voice.parts = [];
  voice.done = true;
  if (voiceOff || save.muted || !parts.length) return;
  // Kaybolan parçanın yerine sessizlik (µ-law'da 0xff) konur.
  const pieces = [];
  for (let n = 0; n < of; n++) {
    try { pieces.push(parts[n] === undefined ? new Uint8Array(VOICE.piece * 0.75).fill(0xff) : Uint8Array.from(atob(parts[n]), (letter) => letter.charCodeAt(0))); } catch { return; }
  }
  const bytes = new Uint8Array(pieces.reduce((sum, piece) => sum + piece.length, 0));
  pieces.reduce((at, piece) => { bytes.set(piece, at); return at + piece.length; }, 0);
  playVoice(bytes, from);
}
function playVoice(bytes, from = 0) {
  if (bytes.length < 100 || bytes.length > VOICE.rate * (VOICE.longest + 1)) return;
  audio ??= new AudioContext();
  audio.resume();
  const clip = audio.createBuffer(1, bytes.length, VOICE.rate);
  const wave = clip.getChannelData(0);
  let peak = 0.01;
  for (let i = 0; i < bytes.length; i++) { wave[i] = fromMuLaw(bytes[i]); peak = Math.max(peak, Math.abs(wave[i])); }
  const sound = audio.createBufferSource(), volume = audio.createGain();
  sound.buffer = clip;
  volume.gain.value = Math.min(4, 0.8 / peak);   // kısık konuşan da duyulsun
  sound.connect(volume).connect(audio.destination);
  sound.start();
  $('hear').classList.add('on');
  talkers.add(from);
  sound.onended = () => { talkers.delete(from); if (!talkers.size) $('hear').classList.remove('on'); };
  if (state === 'play' && !sahaNet?.playing) burst(W / 2, H * 0.22, '#3d8bff', '🔊 Arkadaşın konuşuyor');
}

function setupVoice() {
  const talk = $('talk');
  talk.addEventListener('pointerdown', (event) => { event.preventDefault(); talk.setPointerCapture?.(event.pointerId); startTalk(); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) talk.addEventListener(type, stopTalk);
  talk.addEventListener('contextmenu', (event) => event.preventDefault());
  $('hear').onclick = () => { voiceOff = !voiceOff; updateVoice(); };
  // Klavyede T tuşu basılı tutulunca konuşulur.
  window.addEventListener('keydown', (event) => { if (event.code === 'KeyT' && !event.repeat && !$('voice').hidden) startTalk(); });
  window.addEventListener('keyup', (event) => { if (event.code === 'KeyT') stopTalk(); });
}
