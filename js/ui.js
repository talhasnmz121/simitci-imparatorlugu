// ===== Arayüz: sayaç, ateş, haber bandı, sekmeler, ipuçları =====
const cv = document.getElementById('c'), g = cv.getContext('2d');
let hover = null;

const TABS = [['gens', '🏪 İşletmeler'], ['ups', '⬆️ Yükseltme'], ['ach', '🏅 Başarım']];
const TAB = i => ({x:568 + i * 128, y:8, w:122, h:36});
const MULTS = [1, 10, 100, 'max'];
const MULT = i => ({x:568 + i * 60, y:52, w:54, h:26});
const GEN_ROW = i => ({x:568, y:86 + i * 49, w:382, h:45});
const PRESTIGE_BTN = {x:568, y:536, w:382, h:56};
const CELL = k => ({x:574 + (k % 5) * 76, y:58 + Math.floor(k / 5) * 76, w:68, h:68});
const OWNED_CELL = k => ({x:574 + (k % 9) * 42, y:420 + Math.floor(k / 9) * 42, w:36, h:36});
const inR = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

// ----- Çizim yardımcıları -----
function text(s, x, y, size, col = '#3b2412', align = 'left', weight = '700') {
  g.font = `${weight} ${size}px system-ui, sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y);
}
function textS(s, x, y, size, col = '#fff', align = 'left', weight = '700') {
  g.font = `${weight} ${size}px system-ui, sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
  g.lineWidth = Math.max(3, size / 6); g.strokeStyle = '#3b2412cc'; g.lineJoin = 'round'; g.strokeText(s, x, y);
  g.fillStyle = col; g.fillText(s, x, y); g.lineWidth = 1;
}
function emoji(e, x, y, size) { g.font = `${size}px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(e, x, y); }
function rrect(x, y, w, h, r, fill, stroke) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); g.lineWidth = 1; }
}
function upDesc(u) {
  if (u.type === 'click') return `Tıklama x${u.mult}`;
  if (u.type === 'all') return `Tüm üretim x${u.mult}`;
  if (u.type === 'clickpct') return 'Her tık, saniyelik üretimin %1\'ini ekler';
  if (u.type === 'heat') return 'Fırın ateşi iki kat yavaş söner';
  if (u.type === 'golden') return 'Altın simit daha sık çıkar';
  return `${GENS.find(gn => gn.id === u.gen).n} x${u.mult}`;
}

// ----- Sol taraf -----
function drawCounter() {
  g.save(); const s = FX.scoreScale(); g.translate(280, 36); g.scale(s, s);
  textS(`${fmt(S.simit)} simit`, 0, 0, 32, '#fff8ec', 'center', '900'); g.restore();
  textS(`saniyede ${fmt(rate())} · tık başına ${fmt(clickPower())}`, 280, 72, 15, '#ffe8c2', 'center', '700');
}

function drawBuff() {
  if (buff.t <= 0) return;
  rrect(20, 110, 230, 30, 10, '#ffd166ee');
  text(`✨ ${buff.kind}`, 30, 121, 11, '#3b2412', 'left', '800');
  rrect(30, 131, 210, 4, 2, '#0002'); rrect(30, 131, 210 * buff.t / buff.max, 4, 2, '#e85d04');
}

function drawOrder() {
  if (!order) return;
  const x = 330, y = 108, w = 210, k = Math.min(1, order.got / order.target);
  rrect(x, y, w, 56, 12, '#fff8ecee', '#3a86b4');
  emoji(order.c.e, x + 20, y + 20, 20);
  text(order.c.n, x + 38, y + 14, 12, '#3b2412', 'left', '800');
  text(`${fmt(Math.min(order.got, order.target))} / ${fmt(order.target)}`, x + 38, y + 30, 11, '#7a5a3a', 'left', '700');
  text(`${Math.ceil(order.t)} sn`, x + w - 10, y + 14, 12, order.t < 10 ? '#c1121f' : '#3a86b4', 'right', '900');
  rrect(x + 10, y + 42, w - 20, 7, 3, '#0002'); rrect(x + 10, y + 42, (w - 20) * k, 7, 3, '#52b788');
}

function drawHeat() {
  const x = 160, y = 556, w = 240;
  rrect(x, y, w, 12, 6, '#0004');
  if (heat > 0) {
    const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#ffd166'); gr.addColorStop(1, '#e85d04');
    rrect(x + 2, y + 2, Math.max(8, (w - 4) * heat), 8, 4, gr);
  }
  textS(`🔥 Fırın ateşi x${heatMult().toFixed(1)}`, x + w / 2, y - 10, 12, heat > .7 ? '#ffb703' : '#fff8ec', 'center', '800');
}

function drawNews() {
  rrect(10, 574, 540, 24, 8, '#3b2412cc');
  g.save(); g.beginPath(); g.rect(16, 574, 528, 24); g.clip();
  const txt = news || '📰 Simitçi İmparatorluğu kuruldu!';
  g.font = 'italic 600 12px system-ui, sans-serif';
  const w = g.measureText(txt).width + 60, x = 544 - ((t * 50) % (w + 528));
  text(txt, x, 586, 12, '#ffe8c2', 'left', 'italic 600');
  g.restore();
}

function drawMessages() {
  msgs.forEach((m, i) => {
    g.globalAlpha = Math.min(1, m.life * 2);
    g.font = '700 13px system-ui, sans-serif';
    const w = g.measureText(m.txt).width + 24, y = 334 - (msgs.length - 1 - i) * 30;
    rrect(280 - w / 2, y - 13, w, 26, 13, '#3b2412e6'); text(m.txt, 280, y, 13, m.c, 'center');
    g.globalAlpha = 1;
  });
  floats.forEach(f => { g.globalAlpha = Math.max(0, Math.min(1, f.life * 2)); textS(f.txt, f.x, f.y, 18, f.c, 'center', '900'); g.globalAlpha = 1; });
}

// ----- Sağ taraf -----
function drawTabs() {
  TABS.forEach(([id, label], i) => {
    const r = TAB(i), on = tab === id;
    const extra = id === 'ups' ? ` (${UPS.filter(u => upVisible(u) && S.simit >= u.cost).length})` : id === 'ach' ? ` ${S.ach.length}/${ACH.length}` : '';
    rrect(r.x, r.y, r.w, r.h, 10, on ? '#9e2a2b' : '#fff8ecdd');
    text(label + (id === 'ups' && extra === ' (0)' ? '' : extra), r.x + r.w / 2, r.y + r.h / 2 + 1, 12, on ? '#fff' : '#3b2412', 'center', '800');
  });
}

function drawGens() {
  MULTS.forEach((m, i) => {
    const r = MULT(i), on = buyN === m;
    rrect(r.x, r.y, r.w, r.h, 8, on ? '#9e2a2b' : '#fff8ecdd');
    text(m === 'max' ? 'Max' : `x${m}`, r.x + r.w / 2, r.y + 14, 12, on ? '#fff' : '#3b2412', 'center', '800');
  });
  text(`🌾 ${S.susam} susam · +%${Math.round((permMult() - 1) * 100)} kalıcı`, 950, 65, 12, '#fff8ec', 'right', '800');
  let teased = false;
  GENS.forEach((gn, i) => {
    const r = GEN_ROW(i);
    if (!genVisible(i)) {
      if (teased) return;
      teased = true;
      rrect(r.x, r.y, r.w, r.h, 10, '#fff8ec80'); emoji('❓', r.x + 26, r.y + 23, 24);
      text('???  Biraz daha simit sat…', r.x + 52, r.y + 23, 13, '#7a5a3a', 'left', '700');
      return;
    }
    const n = buyCount(gn), c = costOf(gn, n), ok = S.simit >= c, hov = hover && inR(hover, r);
    rrect(r.x, r.y, r.w, r.h, 10, ok ? (hov ? '#fff' : '#fffaf2') : '#efe2cf', hov ? '#e09f3e' : null);
    emoji(gn.e, r.x + 26, r.y + 23, 26);
    text(gn.n, r.x + 52, r.y + 15, 14, '#3b2412', 'left', '800');
    text(`${n > 1 ? n + ' adet: ' : ''}${fmt(c)} simit`, r.x + 52, r.y + 32, 11, ok ? '#2a9d8f' : '#9e2a2b', 'left', '700');
    text(String(own(gn.id)), r.x + r.w - 12, r.y + 23, 22, '#9e2a2b', 'right', '900');
  });
  const pg = prestigeGain(), can = pg > S.susam;
  rrect(PRESTIGE_BTN.x, PRESTIGE_BTN.y, PRESTIGE_BTN.w, PRESTIGE_BTN.h, 12, can ? '#540b0e' : '#540b0e88');
  text(can ? `🌾 Devret ve +${pg - S.susam} susam al` : '🌾 İmparatorluğu devret', PRESTIGE_BTN.x + 191, PRESTIGE_BTN.y + 18, 14, '#ffd166', 'center', '900');
  text(can ? 'Her şey sıfırlanır, susam başına kalıcı +%10' : `Gerek: ${fmt(PRESTIGE_MIN * Math.pow(S.susam + 1, 2))} toplam (şu an ${fmt(S.total)})`,
    PRESTIGE_BTN.x + 191, PRESTIGE_BTN.y + 38, 11, '#ffe8c2', 'center', '600');
}

function drawUps() {
  const avail = UPS.filter(upVisible), owned = UPS.filter(u => has(u.id));
  if (!avail.length) text('Yeni yükseltmeler için simit pişirmeye devam…', 574, 80, 13, '#fff8ec', 'left', '700');
  avail.forEach((u, k) => {
    const r = CELL(k), ok = S.simit >= u.cost;
    rrect(r.x, r.y, r.w, r.h, 12, ok ? '#fff' : '#efe2cf', ok ? '#e09f3e' : '#d6c2a4');
    g.globalAlpha = ok ? 1 : .45; emoji(u.e, r.x + 34, r.y + 28, 28); g.globalAlpha = 1;
    text(fmt(u.cost), r.x + 34, r.y + 56, 10, ok ? '#2a9d8f' : '#9e2a2b', 'center', '800');
  });
  text(`Alınanlar (${owned.length}/${UPS.length})`, 574, 404, 13, '#fff8ec', 'left', '800');
  owned.forEach((u, k) => { const r = OWNED_CELL(k); rrect(r.x, r.y, r.w, r.h, 8, '#fff8ecaa'); emoji(u.e, r.x + 18, r.y + 18, 20); });
}

function drawAch() {
  ACH.forEach((a, k) => {
    const r = CELL(k), got = S.ach.includes(a.id);
    rrect(r.x, r.y, r.w, r.h, 12, got ? '#fff3b0' : '#efe2cf88', got ? '#e09f3e' : null);
    if (got) emoji(a.e, r.x + 34, r.y + 34, 30); else text('?', r.x + 34, r.y + 35, 26, '#a68a64', 'center', '900');
  });
  const lines = [`Her başarım kalıcı +%${ACH_BONUS * 100} üretim (şu an +%${Math.round(S.ach.length * ACH_BONUS * 100)})`,
    `Tıklama: ${fmt(S.clicks)} · Altın simit: ${S.goldens} · Sipariş: ${S.orders}`, `Tüm zamanlar: ${fmt(S.allTime)} simit`];
  lines.forEach((l, i) => text(l, 574, 380 + i * 22, 12, '#fff8ec', 'left', '700'));
}

// ----- İpucu -----
function tipFor(p) {
  if (tab === 'gens') {
    const i = GENS.findIndex((gn, k) => genVisible(k) && inR(p, GEN_ROW(k)));
    if (i < 0) return null;
    const gn = GENS[i], ms = milestone(own(gn.id));
    return [gn.n, gn.d, `Biri saniyede ${fmt(gn.rate * genMult(gn))} simit`, `Toplam ${fmt(genRate(gn))}/sn${ms > 1 ? ` (x${ms} kilometre taşı)` : ''}`, '25 / 50 / 100 adette üretim ikiye katlanır'];
  }
  if (tab === 'ups') {
    const avail = UPS.filter(upVisible), k = avail.findIndex((u, j) => inR(p, CELL(j)));
    if (k >= 0) return [avail[k].n, upDesc(avail[k]), `${fmt(avail[k].cost)} simit`];
    const owned = UPS.filter(u => has(u.id)), o = owned.findIndex((u, j) => inR(p, OWNED_CELL(j)));
    return o >= 0 ? [owned[o].n, upDesc(owned[o]), 'Alındı ✓'] : null;
  }
  const k = ACH.findIndex((a, j) => inR(p, CELL(j)));
  if (k < 0) return null;
  const a = ACH[k], got = S.ach.includes(a.id);
  return [got ? `${a.e} ${a.n}` : '??? Kilitli', a.d, got ? 'Açıldı ✓' : 'Henüz açılmadı'];
}

function drawTip() {
  if (!hover) return;
  const lines = tipFor(hover);
  if (!lines) return;
  g.font = '600 12px system-ui, sans-serif';
  const w = Math.max(...lines.map(l => g.measureText(l).width)) + 20, h = lines.length * 18 + 12;
  const x = Math.max(4, hover.x - w - 12), y = Math.min(H - h - 4, hover.y + 12);
  rrect(x, y, w, h, 10, '#3b2412f0');
  lines.forEach((l, i) => text(l, x + 10, y + 15 + i * 18, i ? 12 : 13, i ? '#ffe8c2' : '#ffd166', 'left', i ? '600' : '800'));
}

// ----- Ana çizim -----
function draw() {
  const bg = g.createRadialGradient(280, 140, 40, 480, 300, 700);
  bg.addColorStop(0, '#ffe8c2'); bg.addColorStop(.5, '#e9b872'); bg.addColorStop(1, '#b5763a');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  rrect(560, 0, 400, H, 0, '#3b241233');
  const [ox, oy] = FX.offset();
  g.save(); g.translate(ox, oy);
  drawScene(); drawBigSimit();
  FX.draw(g);
  g.restore();
  drawCounter(); drawBuff(); drawOrder(); drawHeat(); drawNews(); drawGolden(); drawMessages();
  drawTabs();
  if (tab === 'gens') drawGens(); else if (tab === 'ups') drawUps(); else drawAch();
  drawTip();
}

// ----- Tıklamalar: işlendiyse true -----
function hitUI(p) {
  const ti = TABS.findIndex((x, i) => inR(p, TAB(i)));
  if (ti >= 0) { tab = TABS[ti][0]; Sfx.play('click'); return true; }
  if (tab === 'gens') {
    const mi = MULTS.findIndex((m, i) => inR(p, MULT(i)));
    if (mi >= 0) { buyN = MULTS[mi]; Sfx.play('click'); return true; }
    const gi = GENS.findIndex((gn, i) => genVisible(i) && inR(p, GEN_ROW(i)));
    if (gi >= 0) { buyGen(GENS[gi].id); return true; }
    if (inR(p, PRESTIGE_BTN)) {
      const gain = prestigeGain();
      if (gain > S.susam && confirm(`İmparatorluğu devret: ${gain - S.susam} yeni susam tanesi kazan, her şey sıfırlansın mı?`)) doPrestige();
      return true;
    }
  } else if (tab === 'ups') {
    const avail = UPS.filter(upVisible), k = avail.findIndex((u, j) => inR(p, CELL(j)));
    if (k >= 0) { buyUp(avail[k].id); return true; }
  }
  return p.x >= 560;
}

const onSimit = p => { const d = Math.hypot(p.x - SIMIT.x, p.y - SIMIT.y); return d <= SIMIT.r && d >= SIMIT.hole * .6; };
