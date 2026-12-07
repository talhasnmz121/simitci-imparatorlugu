// ===== Simitçi İmparatorluğu: durum, kayıt, ekonomi, olaylar =====
let S, buyN = 1, buff = {mult:1, clickMult:1, t:0, max:1, kind:null}, heat = 0, squash = 0;
let golden = null, goldenT = 75, order = null, orderT = 50, msgs = [], floats = [], tab = 'gens', t = 0, saveT = 0, achT = 1;
let news = '', newsT = 4;

const fresh = () => ({simit:0, total:0, gens:{}, ups:[], susam:0, last:Date.now(), allTime:0, clicks:0, goldens:0, orders:0, ach:[], bestHeat:0});

// ----- Küçük yardımcılar -----
const num = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const UNITS = ['', ' bin', ' milyon', ' milyar', ' trilyon', ' katrilyon', ' kentilyon'];
function fmt(n) {
  if (n < 1000) return n < 10 && n % 1 ? n.toFixed(1).replace('.', ',') : Math.floor(n).toString();
  const i = Math.min(UNITS.length - 1, Math.floor(Math.log10(n) / 3));
  return (n / Math.pow(1000, i)).toFixed(2).replace('.', ',') + UNITS[i];
}
const nice = n => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return Math.ceil(n / p) * p; };
function say(txt, c = '#fff8ec') { msgs = [...msgs.slice(-2), {txt, c, life:3}]; }
function floatText(txt, x, y, c = '#fff') { floats = [...floats.slice(-30), {txt, x, y, c, life:1}]; }

// ----- Kayıt (eski sürüm uyumlu) -----
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!d || typeof d.simit !== 'number' || typeof d.gens !== 'object' || !Array.isArray(d.ups)) return fresh();
    const gens = Object.fromEntries(GENS.map(g => [g.id, Math.max(0, Math.floor(num(d.gens[g.id])))]).filter(([, n]) => n > 0));
    const total = Math.max(0, num(d.total));
    return {...fresh(), simit:Math.max(0, d.simit), total, gens, ups:d.ups.filter(id => UPS.some(u => u.id === id)),
      susam:Math.max(0, Math.floor(num(d.susam))), last:num(d.last, Date.now()), allTime:Math.max(total, num(d.allTime)),
      clicks:num(d.clicks), goldens:num(d.goldens), orders:num(d.orders),
      ach:Array.isArray(d.ach) ? d.ach.filter(id => ACH.some(a => a.id === id)) : [], bestHeat:num(d.bestHeat)};
  } catch (e) { console.warn('Kayıt bozuk, yeni imparatorluk kuruluyor', e); return fresh(); }
}
function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({...S, last:Date.now()})); } catch (e) { console.warn('Kaydedilemedi', e); }
}

// ----- Ekonomi -----
const own = id => S.gens[id] || 0;
const has = id => S.ups.includes(id);
const milestone = c => (c >= 100 ? 8 : c >= 50 ? 4 : c >= 25 ? 2 : 1);
const permMult = () => (1 + S.susam * SUSAM_BONUS) * (1 + S.ach.length * ACH_BONUS);
function genMult(g) {
  const ups = UPS.filter(u => has(u.id) && (u.type === 'all' || (u.type === 'gen' && u.gen === g.id))).reduce((a, u) => a * u.mult, 1);
  return ups * milestone(own(g.id)) * permMult();
}
const genRate = g => own(g.id) * g.rate * genMult(g);
const baseRate = () => GENS.reduce((a, g) => a + genRate(g), 0);
const rate = () => baseRate() * buff.mult;
const heatMult = () => 1 + HEAT_MAX_MULT * heat;
function clickPower() {
  const m = UPS.filter(u => has(u.id) && u.type === 'click').reduce((a, u) => a * u.mult, 1);
  const pct = has('tikla') ? baseRate() * .01 : 0;
  return (m * permMult() + pct) * buff.clickMult * heatMult();
}
const costOf = (g, n) => { const b = g.cost * Math.pow(COST_GROWTH, own(g.id)); return b * (Math.pow(COST_GROWTH, n) - 1) / (COST_GROWTH - 1); };
function maxBuy(g) {
  const b = g.cost * Math.pow(COST_GROWTH, own(g.id));
  return Math.max(0, Math.floor(Math.log(1 + S.simit * (COST_GROWTH - 1) / b) / Math.log(COST_GROWTH)));
}
const buyCount = g => (buyN === 'max' ? Math.max(1, maxBuy(g)) : buyN);
const prestigeGain = () => Math.floor(Math.sqrt(S.total / PRESTIGE_MIN));
const genVisible = i => i === 0 || own(GENS[i].id) > 0 || own(GENS[i - 1].id) > 0 || S.total >= GENS[i].cost * .5;
const upVisible = u => !has(u.id) && S.total >= u.cost * .3;

function earn(n) {
  S = {...S, simit:S.simit + n, total:S.total + n, allTime:S.allTime + n};
  if (order) order = {...order, got:order.got + n};
}

// ----- Oyuncu eylemleri -----
function clickSimit(x, y) {
  const p = clickPower();
  earn(p);
  heat = Math.min(1, heat + HEAT_PER_CLICK); squash = 1;
  S = {...S, clicks:S.clicks + 1, bestHeat:Math.max(S.bestHeat, heat)};
  floatText('+' + fmt(p), x + (Math.random() - .5) * 30, y - 10, heat > .7 ? '#ffb703' : '#fff');
  FX.splash(x, y, 5, '#fff3c4');
  Sfx.play('crunch');
}

function buyGen(id) {
  const g = GENS.find(x => x.id === id), n = buyCount(g), c = costOf(g, n);
  if (S.simit < c) { Sfx.play('fail'); return false; }
  const before = milestone(own(id));
  S = {...S, simit:S.simit - c, gens:{...S.gens, [id]:own(id) + n}};
  Sfx.play('buy');
  if (milestone(own(id)) > before) say(`${g.e} ${g.n}: ${own(id)} adet! Üretim x${milestone(own(id))}`, '#ffd166');
  return true;
}

function buyUp(id) {
  const u = UPS.find(x => x.id === id);
  if (!u || has(id)) return;
  if (S.simit < u.cost) { Sfx.play('fail'); return; }
  S = {...S, simit:S.simit - u.cost, ups:[...S.ups, id]};
  Sfx.play('buy'); say(`${u.e} ${u.n} alındı!`, '#b7e4c7'); save();
}

function doPrestige() {
  const gain = prestigeGain();
  if (gain <= S.susam) return;
  S = {...fresh(), susam:gain, allTime:S.allTime, clicks:S.clicks, goldens:S.goldens, orders:S.orders, ach:S.ach, bestHeat:S.bestHeat};
  buff = {mult:1, clickMult:1, t:0, max:1, kind:null}; order = null; heat = 0;
  Sfx.play('prestige'); FX.shake(8); say(`🌾 Yeni nesil! ${gain} susam tanesi: kalıcı +%${Math.round(gain * SUSAM_BONUS * 100)}`, '#ffd166'); save();
}

// ----- Altın simit -----
function spawnGolden() {
  golden = {x:60 + Math.random() * 440, y:130 + Math.random() * 150, life:GOLDEN_LIFE};
  Sfx.play('golden');
}
function catchGolden() {
  const {x, y} = golden, r = Math.random();
  golden = null;
  S = {...S, goldens:S.goldens + 1};
  FX.sparkle(x, y); Sfx.play('rare');
  if (r < .45) { buff = {mult:7, clickMult:1, t:20, max:20, kind:'Kandil bereketi: üretim x7'}; say('✨ Kandil bereketi! 20 sn üretim x7', '#ffd166'); }
  else if (r < .75) { buff = {mult:1, clickMult:20, t:12, max:12, kind:'Susam fırtınası: tık x20'}; say('✨ Susam fırtınası! 12 sn tık x20', '#ffd166'); }
  else { const n = Math.max(50, rate() * 120 + S.simit * .1); earn(n); floatText('+' + fmt(n) + '!', x, y, '#ffd166'); say(`✨ Bereket! +${fmt(n)} simit`, '#ffd166'); }
}
const goldenAt = p => golden && Math.hypot(p.x - golden.x, p.y - golden.y) < 34;

function updateGolden(dt) {
  if (golden) { golden = golden.life - dt > 0 ? {...golden, life:golden.life - dt} : null; return; }
  goldenT -= dt;
  if (goldenT > 0) return;
  spawnGolden();
  goldenT = (60 + Math.random() * 90) * (has('altin2') ? .6 : 1);
}

// ----- Toplu siparişler -----
function updateOrder(dt) {
  if (!order) {
    orderT -= dt;
    if (orderT > 0 || S.total < 200) return;
    const target = nice(Math.max(100, rate() * 32 + clickPower() * 3 * 25));
    order = {c:pick(CUSTOMERS), target, got:0, t:ORDER_TIME};
    Sfx.play('order'); say(`📦 ${order.c.e} ${order.c.n} ${fmt(target)} simit istiyor! ${ORDER_TIME} sn`, '#a5d8ff');
    return;
  }
  if (order.got >= order.target) {
    const reward = order.target;
    S = {...S, orders:S.orders + 1}; earn(reward);
    say(`📦 ${order.c.n} siparişi yetişti! Bahşiş +${fmt(reward)} simit`, '#b7e4c7');
    Sfx.play('quest'); FX.coins(445, 150, 10); FX.bump();
    order = null; orderT = ORDER_GAP[0] + Math.random() * (ORDER_GAP[1] - ORDER_GAP[0]);
    return;
  }
  order = {...order, t:order.t - dt};
  if (order.t > 0) return;
  say(`${order.c.e} ${order.c.n} başka simitçiye gitti…`, '#ffadad'); Sfx.play('fail');
  order = null; orderT = ORDER_GAP[0] + Math.random() * (ORDER_GAP[1] - ORDER_GAP[0]);
}

// ----- Başarımlar -----
function checkAch() {
  const unlocked = ACH.filter(a => !S.ach.includes(a.id) && a.test(S));
  if (!unlocked.length) return;
  S = {...S, ach:[...S.ach, ...unlocked.map(a => a.id)]};
  unlocked.forEach(a => say(`🏅 Başarım: ${a.e} ${a.n} (+%${ACH_BONUS * 100} üretim)`, '#ffd166'));
  Sfx.play('ach');
}

// ----- Zaman akışı -----
function applyOffline() {
  const away = Math.min(MAX_OFFLINE, Math.max(0, (Date.now() - S.last) / 1000));
  const n = baseRate() * away * OFFLINE_RATE;
  S = {...S, last:Date.now()};
  if (away < 30 || n <= 0) return 0;
  earn(n);
  return n;
}

function update(dt) {
  t += dt;
  msgs = msgs.map(m => ({...m, life:m.life - dt})).filter(m => m.life > 0);
  floats = floats.map(f => ({...f, life:f.life - dt, y:f.y - 60 * dt})).filter(f => f.life > 0);
  earn(rate() * dt);
  if (buff.t > 0) buff = buff.t - dt > 0 ? {...buff, t:buff.t - dt} : {mult:1, clickMult:1, t:0, max:1, kind:null};
  heat = Math.max(0, heat - dt * HEAT_DECAY * (has('korluk') ? .5 : 1));
  squash = Math.max(0, squash - dt * 8);
  updateGolden(dt); updateOrder(dt);
  achT -= dt; if (achT <= 0) { achT = 1; checkAch(); }
  newsT -= dt; if (newsT <= 0) { news = '📰 ' + pick(NEWS); newsT = 18; }
  saveT += dt; if (saveT > 5) { saveT = 0; save(); }
}
