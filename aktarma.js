// ---------- YEDEK YOL: iki cihaz doğrudan bağlanamazsa mesajlar bir aktarma servisinden geçer ----------
// Bazı modemler ve mobil internet, cihazların doğrudan bağlanmasına izin vermez. O zaman iki cihaz da
// aynı servise bağlanır; servis birinin yazdığını diğerine iletir. Dil: MQTT 3.1.1, yalnızca gereken kadarı.
// Kanalın adı her denemede yeniden üretilen uzun, rastgele bir anahtardır. Oyun verisi yalnızca sayılardır.
// İkincisi saniyede ~10 mesajdan fazlasını yavaşlatır; yalnızca ilki açılmazsa kullanılır (online.js: backup).
const RELAYS = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'];

const randomKey = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('');

/** Aktarma servisine bağlanır. on: { open, data, close }. Dönen nesneyle mesaj gönderilir ve kapatılır. */
function openRelay(url, key, host, on) {
  const write = new TextEncoder(), read = new TextDecoder();
  const text = (value) => { const bytes = write.encode(value); return [bytes.length >> 8, bytes.length & 255, ...bytes]; };
  const sendTo = text(`meyve-kahramanlari/${key}/${host ? 'b' : 'a'}`);
  const listen = text(`meyve-kahramanlari/${key}/${host ? 'a' : 'b'}`);
  let left = new Uint8Array(0), ready = false, closed = false, beat;
  const ws = new WebSocket(url, 'mqtt');
  ws.binaryType = 'arraybuffer';

  const packet = (type, body) => {
    if (ws.readyState !== 1) return;
    const size = [];
    let n = body.length;
    do { size.push((n % 128) | (n > 127 ? 128 : 0)); n = Math.floor(n / 128); } while (n);
    ws.send(new Uint8Array([type, ...size, ...body]));
  };
  const close = () => {
    if (closed) return;
    closed = true;
    ready = false;
    clearInterval(beat);
    ws.close();
  };
  const fail = () => { if (!closed) { close(); on.close(); } };

  const receive = (type, body) => {
    if (type === 2) {   // servis kabul etti: kanalı dinle
      if (body[1] !== 0) return fail();
      packet(0x82, [0, 1, ...listen, 0]);
    }
    if (type === 9) {   // dinleme başladı
      ready = true;
      on.open();
    }
    if (type === 3) {
      let data;
      try { data = JSON.parse(read.decode(body.subarray(2 + body[0] * 256 + body[1]))); } catch { return; }
      on.data(data);
    }
  };
  ws.onopen = () => {
    packet(0x10, [...text('MQTT'), 4, 2, 0, 60, ...text(`mk${randomKey().slice(0, 18)}`)]);
    beat = setInterval(() => packet(0xc0, []), 25000);
  };
  ws.onmessage = (event) => {
    const bytes = new Uint8Array(left.length + event.data.byteLength);
    bytes.set(left);
    bytes.set(new Uint8Array(event.data), left.length);
    let at = 0;
    while (!closed) {   // bir seferde birden çok veya yarım mesaj gelebilir
      let size = 0, shift = 1, n = at + 1;
      for (; n < bytes.length; n++) {
        size += (bytes[n] & 127) * shift;
        shift *= 128;
        if (bytes[n] < 128) break;
      }
      if (n >= bytes.length || n + 1 + size > bytes.length) break;
      receive(bytes[at] >> 4, bytes.subarray(n + 1, n + 1 + size));
      at = n + 1 + size;
    }
    left = bytes.slice(at);
  };
  ws.onclose = ws.onerror = fail;
  return {
    relay: true,
    isOpen: () => ready,
    waiting: () => ws.bufferedAmount,
    send: (data) => packet(0x30, [...sendTo, ...write.encode(JSON.stringify(data))]),
    close,
  };
}
