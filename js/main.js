// ===== Giriş ve ana döngü =====
const MAX_DT = .05;

function canvasPoint(e) {
  const r = cv.getBoundingClientRect();
  return {x:(e.clientX - r.left) * W / r.width, y:(e.clientY - r.top) * H / r.height};
}

function press(p) {
  Sfx.unlock();
  if (goldenAt(p)) return catchGolden();
  if (hitUI(p)) return;
  if (onSimit(p)) clickSimit(p.x, p.y);
}

cv.addEventListener('pointerdown', e => { e.preventDefault(); press(canvasPoint(e)); });
cv.addEventListener('pointermove', e => { hover = canvasPoint(e); cv.style.cursor = onSimit(hover) || goldenAt(hover) ? 'pointer' : 'default'; });
cv.addEventListener('pointerleave', () => { hover = null; });
cv.addEventListener('contextmenu', e => e.preventDefault());

// Klavye: boşluk = simit (basılı tutma sayılmaz), 1-9 = işletme al, M = ses
window.addEventListener('keydown', e => {
  if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; }
  Sfx.unlock();
  if (e.code === 'Space') { e.preventDefault(); clickSimit(SIMIT.x + (Math.random() - .5) * 120, SIMIT.y - 60); return; }
  const n = Number(e.key);
  if (n >= 1 && n <= GENS.length && genVisible(n - 1)) { buyGen(GENS[n - 1].id); return; }
  if (e.code === 'KeyM') Sfx.toggle();
});
window.addEventListener('beforeunload', save);
// Sekme arka plandayken döngü durur: dönüşte geçen zamanı hesapla
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { S = {...S, last:Date.now()}; save(); return; }
  const n = applyOffline();
  if (n > 0) say(`Sen yokken çıraklar ${fmt(n)} simit sattı!`, '#ffd166');
});

// ----- Başlat -----
S = load();
const awayGain = applyOffline();
if (awayGain > 0) say(`Sen yokken çıraklar ${fmt(awayGain)} simit sattı!`, '#ffd166');

let last = performance.now(), crashed = false;
function frame(now) {
  const dt = Math.min(MAX_DT, Math.max(0, (now - last) / 1000)); last = now;
  try {
    update(dt); FX.update(dt); draw();
  } catch (err) {
    if (!crashed) { crashed = true; console.error('Oyun döngüsü hatası', err); }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
