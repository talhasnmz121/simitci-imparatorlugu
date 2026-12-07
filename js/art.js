// ===== Sanat: büyüyen şehir manzarası, büyük simit, altın simit =====
const SCENE = {x:10, y:100, w:540, h:224};
const STREET_Y = SCENE.y + 170, SEA_Y = SCENE.y + 196;
const srand = s => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const tier = n => (n >= 50 ? 3 : n >= 10 ? 2 : n >= 1 ? 1 : 0);

function ellipse(x, y, rx, ry, fill, rot = 0) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, 7); g.fill(); }
function rect(x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }

// ----- Gökyüzü ve uzak şehir -----
function drawSkyline() {
  const sky = g.createLinearGradient(0, SCENE.y, 0, STREET_Y); sky.addColorStop(0, '#ffcf99'); sky.addColorStop(1, '#fff1d6');
  g.fillStyle = sky; g.fillRect(SCENE.x, SCENE.y, SCENE.w, SCENE.h);
  ellipse(SCENE.x + 70, SCENE.y + 46, 22, 22, '#fff3b0');
  g.fillStyle = '#efc58f';                                    // uzak kubbeler ve kuleler
  for (let i = 0; i < 9; i++) {
    const x = SCENE.x + 20 + i * 62, h = 26 + srand(i) * 30, base = STREET_Y;
    g.fillRect(x, base - h, 44, h);
    if (i % 3 === 1) { g.beginPath(); g.arc(x + 22, base - h, 20, Math.PI, 0); g.fill(); g.fillRect(x + 50, base - h - 34, 5, h + 34); }
  }
}

function drawSea() {
  rect(SCENE.x, SEA_Y, SCENE.w, SCENE.y + SCENE.h - SEA_Y, '#3a86b4');
  g.strokeStyle = '#ffffff40';
  for (let i = 0; i < 2; i++) {
    g.beginPath();
    for (let x = SCENE.x; x <= SCENE.x + SCENE.w; x += 16) g.lineTo(x, SEA_Y + 10 + i * 10 + Math.sin(x / 30 + t * 2 + i) * 2);
    g.stroke();
  }
  const n = Math.min(3, Math.ceil(own('vapur') / 10));
  for (let i = 0; i < n; i++) {
    const x = SCENE.x + ((t * (18 + i * 6) + i * 190) % (SCENE.w + 120)) - 60, y = SEA_Y + 12 + i * 3;
    g.fillStyle = '#f8f9fa'; g.beginPath(); g.moveTo(x - 34, y - 8); g.lineTo(x + 34, y - 8); g.lineTo(x + 28, y + 2); g.lineTo(x - 28, y + 2); g.fill();
    rect(x - 18, y - 16, 36, 8, '#fff'); rect(x - 3, y - 24, 7, 8, '#f2c94c');
    rect(x - 32, y - 4, 64, 2, '#1d3557');
  }
}

// ----- İşletme binaları -----
function sign(x, y, w, txt, col) {
  rect(x, y, w, 12, col); g.font = '800 9px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#fff'; g.fillText(txt, x + w / 2, y + 6.5);
}
function forSale(x, w) {
  rect(x + w / 2 - 1, STREET_Y - 30, 3, 30, '#6f4518');
  rect(x + w / 2 - 22, STREET_Y - 42, 44, 16, '#fff');
  g.font = '900 9px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#c1121f';
  g.fillText('SATILIK', x + w / 2, STREET_Y - 34);
}

const BUILD = {
  firin(x, n) {
    const h = 34 + tier(n) * 8;
    rect(x, STREET_Y - h, 72, h, '#e9c46a'); rect(x + 50, STREET_Y - h - 22, 10, 22, '#8d5524');
    g.fillStyle = '#9c6644'; g.beginPath(); g.moveTo(x - 4, STREET_Y - h); g.lineTo(x + 36, STREET_Y - h - 16); g.lineTo(x + 76, STREET_Y - h); g.fill();
    rect(x + 8, STREET_Y - 22, 22, 22, '#3d2a1e'); ellipse(x + 19, STREET_Y - 10, 7, 6, `rgba(255,140,40,${.6 + .3 * Math.sin(t * 8)})`);
    rect(x + 40, STREET_Y - 26, 24, 14, '#fff1d6'); sign(x + 4, STREET_Y - h + 4, 64, 'FIRIN', '#bc4749');
    if (Math.random() < .08) FX.smoke(x + 55, STREET_Y - h - 24);
  },
  cay(x, n) {
    const h = 32 + tier(n) * 6;
    rect(x, STREET_Y - h, 70, h, '#a7c957'); rect(x - 4, STREET_Y - h - 6, 78, 8, '#6a994e');
    sign(x + 4, STREET_Y - h + 4, 62, 'ÇAY EVİ', '#386641');
    for (let i = 0; i < Math.min(3, tier(n) + 1); i++) {
      rect(x + 10 + i * 18, STREET_Y - 18, 6, 10, '#c1121f'); ellipse(x + 13 + i * 18, STREET_Y - 6, 7, 2, '#6f4518');
      if (Math.random() < .03) FX.steam(x + 13 + i * 18, STREET_Y - 20);
    }
  },
  fabrika(x, n) {
    const h = 44 + tier(n) * 10;
    rect(x, STREET_Y - h, 100, h, '#adb5bd');
    for (let i = 0; i < 3; i++) { g.fillStyle = '#868e96'; g.beginPath(); g.moveTo(x + i * 33, STREET_Y - h); g.lineTo(x + i * 33 + 16, STREET_Y - h - 14); g.lineTo(x + i * 33 + 33, STREET_Y - h); g.fill(); }
    rect(x + 80, STREET_Y - h - 40, 12, 40, '#6c757d');
    if (Math.random() < .12) FX.smoke(x + 86, STREET_Y - h - 42);
    rect(x + 6, STREET_Y - 18, 88, 6, '#495057');                                  // bant ve simitler
    for (let i = 0; i < 6; i++) { const sx = x + 8 + ((t * 30 + i * 15) % 84); g.strokeStyle = '#c57b37'; g.lineWidth = 3; g.beginPath(); g.arc(sx, STREET_Y - 22, 4, 0, 7); g.stroke(); }
    g.lineWidth = 1; sign(x + 20, STREET_Y - h + 6, 60, 'FABRİKA', '#495057');
  },
  holding(x, n) {
    const towers = Math.min(3, tier(n));
    for (let i = 0; i < towers; i++) {
      const h = 90 + i * 22, tx = x + i * 22;
      rect(tx, STREET_Y - h, 30, h, i % 2 ? '#457b9d' : '#1d3557');
      for (let y = STREET_Y - h + 8; y < STREET_Y - 8; y += 10) rect(tx + 5, y, 20, 4, '#a8dadc90');
    }
    g.strokeStyle = '#ffd166'; g.lineWidth = 4; g.beginPath(); g.arc(x + 15, STREET_Y - 104, 8, 0, 7); g.stroke(); g.lineWidth = 1;
  },
  uzay(x) {
    rect(x, STREET_Y - 8, 50, 8, '#6c757d'); rect(x + 6, STREET_Y - 60, 4, 52, '#adb5bd');
    const lift = (t * 20) % 260, y = STREET_Y - 12 - Math.max(0, lift - 60) * 1.6;
    if (y > SCENE.y - 40) drawRocket(x + 28, y);
    if (lift > 60 && y > SCENE.y) FX.smoke(x + 28, y + 18);
  }};

function drawRocket(x, y) {
  rect(x - 6, y - 24, 12, 26, '#f8f9fa');
  g.fillStyle = '#e63946'; g.beginPath(); g.moveTo(x - 6, y - 24); g.lineTo(x, y - 36); g.lineTo(x + 6, y - 24); g.fill();
  g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x - 11, y + 6); g.lineTo(x - 6, y - 6); g.fill();
  g.beginPath(); g.moveTo(x + 6, y); g.lineTo(x + 11, y + 6); g.lineTo(x + 6, y - 6); g.fill();
  ellipse(x, y - 14, 3, 3, '#48cae4');
}

function drawPortal() {
  const cx = SCENE.x + SCENE.w - 70, cy = SCENE.y + 52;
  for (let i = 5; i > 0; i--) ellipse(cx, cy, 10 + i * 7, 6 + i * 4, `hsla(${(t * 60 + i * 40) % 360},80%,65%,${.18 + i * .05})`, t * .5 + i);
  ellipse(cx, cy, 10, 6, '#fff');
  for (let i = 0; i < 4; i++) {
    const a = t * 2 + i * 1.57, r = 26 + Math.sin(t * 3 + i) * 6;
    g.strokeStyle = '#c57b37'; g.lineWidth = 3; g.beginPath(); g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .6, 5, 0, 7); g.stroke();
  }
  g.lineWidth = 1;
}

const LOTS = [['firin', 18, 80], ['cay', 110, 76], ['fabrika', 200, 104], ['holding', 316, 80], ['uzay', 404, 60]];

function drawLots() {
  const next = GENS.findIndex(gn => !own(gn.id));
  LOTS.forEach(([id, dx, w]) => {
    const x = SCENE.x + dx;
    if (own(id)) BUILD[id](x, own(id));
    else if (GENS[next] && GENS[next].id === id) forSale(x, w);
  });
}

// ----- Sokak: tablacılar ve seyyar arabalar -----
function drawVendor(x, y, ph) {
  const step = Math.sin(ph) * 3;
  g.strokeStyle = '#3d405b'; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x - 3 + step, y); g.moveTo(x, y - 14); g.lineTo(x + 3 - step, y); g.stroke();
  g.lineWidth = 1; g.lineCap = 'butt';
  rect(x - 4, y - 26, 8, 13, '#e07a5f'); ellipse(x, y - 30, 4, 4, '#f2cc8f');
  ellipse(x, y - 36, 11, 3, '#8d5524');
  for (let i = -1; i <= 1; i++) { g.strokeStyle = '#c57b37'; g.lineWidth = 2; g.beginPath(); g.arc(x + i * 6, y - 38, 2.5, 0, 7); g.stroke(); }
  g.lineWidth = 1;
}

function drawCart(x, y) {
  rect(x - 16, y - 22, 32, 16, '#e63946'); rect(x - 13, y - 34, 26, 12, '#caf0f8aa');
  for (let i = -1; i <= 1; i++) { g.strokeStyle = '#c57b37'; g.lineWidth = 2; g.beginPath(); g.arc(x + i * 8, y - 28, 3, 0, 7); g.stroke(); }
  g.lineWidth = 1;
  ellipse(x - 9, y - 4, 4, 4, '#212529'); ellipse(x + 9, y - 4, 4, 4, '#212529');
  rect(x + 16, y - 20, 8, 2, '#6c757d');
}

function drawStreet() {
  rect(SCENE.x, STREET_Y, SCENE.w, SEA_Y - STREET_Y, '#b08968');
  for (let x = SCENE.x; x < SCENE.x + SCENE.w; x += 30) rect(x, STREET_Y + 12, 14, 2, '#ddb89290');
  const carts = Math.min(5, own('araba')), vendors = Math.min(6, own('tabla'));
  for (let i = 0; i < carts; i++) drawCart(SCENE.x + ((t * 22 + i * 113) % (SCENE.w + 60)) - 30, STREET_Y + 22);
  for (let i = 0; i < vendors; i++) {
    const dir = i % 2 ? -1 : 1, x = SCENE.x + ((dir * t * 14 + i * 87 + 2000) % (SCENE.w + 40)) - 20;
    drawVendor(x, STREET_Y + 10, t * 6 + i);
  }
}

function drawScene() {
  g.save(); g.beginPath(); g.roundRect(SCENE.x, SCENE.y, SCENE.w, SCENE.h, 16); g.clip();
  drawSkyline();
  if (own('zaman')) drawPortal();
  if (own('uzay') >= 10) { const a = t * .6; drawRocket(SCENE.x + 270 + Math.cos(a) * 200, SCENE.y + 60 + Math.sin(a) * 30); }
  drawLots(); drawStreet(); drawSea();
  g.restore();
  g.strokeStyle = '#8c4f1f'; g.lineWidth = 3; g.beginPath(); g.roundRect(SCENE.x, SCENE.y, SCENE.w, SCENE.h, 16); g.stroke(); g.lineWidth = 1;
}

// ----- Simitler -----
function drawSimitShape(x, y, r, hole, gold) {
  const ring = (r + hole) / 2, thick = (r - hole) / 2;
  ellipse(x + 4, y + 10, r, r * .9, '#00000030');
  const gr = g.createRadialGradient(x, y, hole, x, y, r);
  gr.addColorStop(0, gold ? '#b8860b' : '#8c4f1f'); gr.addColorStop(.35, gold ? '#ffd60a' : '#c98843');
  gr.addColorStop(.7, gold ? '#ffe680' : '#b8692c'); gr.addColorStop(1, gold ? '#b8860b' : '#7a3f17');
  g.strokeStyle = gr; g.lineWidth = thick * 2; g.beginPath(); g.arc(x, y, ring, 0, 7); g.stroke(); g.lineWidth = 1;
  g.strokeStyle = gold ? '#fff7' : '#ffffff22'; g.lineWidth = thick * .5;                  // parlak hat
  g.beginPath(); g.arc(x, y, ring, Math.PI * 1.1, Math.PI * 1.6); g.stroke(); g.lineWidth = 1;
}

function drawBigSimit() {
  const s = 1 - squash * .07 + Math.sin(t * 2) * .01, {x, y, r, hole} = SIMIT;
  if (heat > 0) {
    const gl = g.createRadialGradient(x, y, r * .6, x, y, r * 1.5);
    gl.addColorStop(0, `rgba(255,140,40,${.45 * heat})`); gl.addColorStop(1, 'rgba(255,140,40,0)');
    g.fillStyle = gl; g.fillRect(x - r * 1.5, y - r * 1.5, r * 3, r * 3);
  }
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(t * .05);
  drawSimitShape(0, 0, r, hole, false);
  for (let i = 0; i < 90; i++) {                                                         // susamlar
    const a = srand(i) * Math.PI * 2, d = hole + 6 + srand(i + 200) * (r - hole - 12);
    ellipse(Math.cos(a) * d, Math.sin(a) * d, 3, 1.6, i % 4 ? '#fff3c4' : '#f2d492', a + srand(i + 9));
  }
  g.restore();
}

function drawGolden() {
  if (!golden) return;
  const pulse = 1 + Math.sin(t * 6) * .08, fade = Math.min(1, golden.life);
  g.save(); g.globalAlpha = fade; g.translate(golden.x, golden.y); g.scale(pulse, pulse); g.rotate(t);
  const gl = g.createRadialGradient(0, 0, 10, 0, 0, 50); gl.addColorStop(0, '#fff3b0cc'); gl.addColorStop(1, '#fff3b000');
  g.fillStyle = gl; g.fillRect(-50, -50, 100, 100);
  drawSimitShape(0, 0, 26, 9, true);
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + t; ellipse(Math.cos(a) * 34, Math.sin(a) * 34, 2.5, 2.5, '#fff'); }
  g.restore();
}
