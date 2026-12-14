// Oyunu ev ağındaki tablete açar. Çalıştırma: "tablette-oyna.bat" dosyasına çift tıklayın.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = 8080;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
};

const server = http.createServer((req, res) => {
  let name;
  try {
    name = decodeURIComponent(req.url.split('?')[0]);
  } catch {
    name = '';
  }
  const file = path.join(__dirname, name === '/' ? 'index.html' : name);
  const type = TYPES[path.extname(file).toLowerCase()];
  // Yalnızca bu klasördeki oyun dosyaları verilir.
  if (!type || !file.startsWith(__dirname + path.sep)) {
    res.writeHead(404).end();
    return;
  }
  fs.readFile(file, (error, data) => {
    if (error) res.writeHead(404).end();
    else res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' }).end(data);
  });
});

server.on('error', (error) => {
  console.log(error.code === 'EADDRINUSE' ? 'Oyun zaten açık görünüyor. Diğer siyah pencereye bakın.' : error.message);
  process.exitCode = 1;
});

server.listen(PORT, () => {
  const addresses = Object.values(os.networkInterfaces()).flat()
    .filter((a) => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.'))
    .map((a) => a.address)
    .sort((a, b) => b.startsWith('192.168.') - a.startsWith('192.168.'));
  console.log('\n  MEYVE KAHRAMANLARI HAZIR\n\n  Tabletin tarayıcısına şunu yazın:\n');
  addresses.forEach((ip, i) => console.log(`${i ? '  (olmazsa)  ' : '  '}http://${ip}:${PORT}`));
  console.log('\n  Tablet ve bilgisayar aynı Wi-Fi ağında olmalı.\n  Oyun bitince bu pencereyi kapatın.\n');
});
