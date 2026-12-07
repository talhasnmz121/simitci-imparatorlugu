// ===== Simitçi İmparatorluğu: sabitler ve oyun verisi =====
const W = 960, H = 600, SAVE_KEY = 'simitci-save';
const COST_GROWTH = 1.15, OFFLINE_RATE = .5, MAX_OFFLINE = 8 * 3600, PRESTIGE_MIN = 1e6, SUSAM_BONUS = .1, ACH_BONUS = .02;
const EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
const SIMIT = {x:280, y:440, r:100, hole:34};

// İşletmeler (id'ler eski kayıtla aynı kalmalı)
const GENS = [
  {id:'tabla',   n:'Simit Tablası',   e:'🧺', cost:15,     rate:.1,    d:'Kafada tabla, köşe başında'},
  {id:'araba',   n:'Seyyar Araba',    e:'🛒', cost:100,    rate:1,     d:'Camlı, tekerlekli, zilli'},
  {id:'firin',   n:'Mahalle Fırını',  e:'🔥', cost:1100,   rate:8,     d:'Sabah 5\'te kuyruk'},
  {id:'cay',     n:'Çay Ortaklığı',   e:'☕', cost:12000,  rate:47,    d:'Simit + çay = ayrılmaz ikili'},
  {id:'vapur',   n:'Vapur Büfesi',    e:'⛴️', cost:130000, rate:260,   d:'Martılar ayrıca pay istiyor'},
  {id:'fabrika', n:'Simit Fabrikası', e:'🏭', cost:1.4e6,  rate:1400,  d:'Bant sistemi, susam robotu'},
  {id:'holding', n:'Simit Holding',   e:'🏢', cost:2e7,    rate:7800,  d:'Plaza, toplantı, simit'},
  {id:'uzay',    n:'Uzay Fırını',     e:'🚀', cost:3.3e8,  rate:44000, d:'Yörüngede yer çekimsiz susam'},
  {id:'zaman',   n:'Zaman Fırını',    e:'⏳', cost:5.1e9,  rate:26e4,  d:'Dünün simidini bugün sat'}];

// type: click (tık x), gen (işletme x), all (tüm üretim x), clickpct (tık + üretimin %1'i),
//       heat (fırın ateşi yavaş söner), golden (altın simit daha sık gelir)
const UPS = [
  {id:'susam1', e:'🌰', n:'Bol susam',               cost:100,    type:'click', mult:2},
  {id:'tabla2', e:'🎩', n:'Çift katlı tabla',        cost:200,    type:'gen', gen:'tabla',   mult:2},
  {id:'zil',    e:'🔔', n:'Seyyar araba zili',       cost:500,    type:'gen', gen:'araba',   mult:2},
  {id:'pekmez', e:'🍯', n:'Pekmezli hamur',          cost:1000,   type:'click', mult:2},
  {id:'odun',   e:'🪵', n:'Meşe odunu',              cost:1.1e4,  type:'gen', gen:'firin',   mult:2},
  {id:'korluk', e:'🧯', n:'Körük',                   cost:2e4,    type:'heat'},
  {id:'tabla3', e:'🛍️', n:'Tabla franchise',         cost:3e4,    type:'gen', gen:'tabla',   mult:3},
  {id:'kol',    e:'💪', n:'Simitçi bileği',          cost:5e4,    type:'click', mult:3},
  {id:'ince',   e:'🫖', n:'İnce belli bardak',       cost:1.2e5,  type:'gen', gen:'cay',     mult:2},
  {id:'araba2', e:'🛺', n:'Motorlu araba',           cost:2e5,    type:'gen', gen:'araba',   mult:3},
  {id:'sabah',  e:'🌅', n:'Sabah simidi kampanyası', cost:2.5e5,  type:'all', mult:1.5},
  {id:'altin2', e:'🧲', n:'Altın simit mıknatısı',   cost:5e5,    type:'golden'},
  {id:'tikla',  e:'🖱️', n:'Tık başına %1 üretim',    cost:1e6,    type:'clickpct'},
  {id:'mart',   e:'🐦', n:'Martı sigortası',         cost:1.3e6,  type:'gen', gen:'vapur',   mult:2},
  {id:'reklam', e:'📺', n:'Jingle: "Simiiit!"',      cost:5e6,    type:'all', mult:2},
  {id:'bant',   e:'⚙️', n:'Hızlı bant',              cost:1.4e7,  type:'gen', gen:'fabrika', mult:2},
  {id:'plaza',  e:'💼', n:'Plaza toplantısı',        cost:2e8,    type:'gen', gen:'holding', mult:2},
  {id:'yakit',  e:'⛽', n:'Susam yakıtı',            cost:3.3e9,  type:'gen', gen:'uzay',    mult:2},
  {id:'kum',    e:'⌛', n:'Kum saati ustası',        cost:5.1e10, type:'gen', gen:'zaman',   mult:2}];

// Başarımlar: her biri üretimi kalıcı %2 artırır. test(S) → true ise açılır
const ACH = [
  {id:'tik100',  e:'👆', n:'Isınma turu',      d:'100 kez tıkla',                 test:s => s.clicks >= 100},
  {id:'tik1k',   e:'✋', n:'Hamur eli',        d:'1.000 kez tıkla',               test:s => s.clicks >= 1000},
  {id:'tik10k',  e:'🦾', n:'Demir bilek',      d:'10.000 kez tıkla',              test:s => s.clicks >= 1e4},
  {id:'top1k',   e:'🥯', n:'İlk tabla',        d:'Toplam 1.000 simit',            test:s => s.allTime >= 1e3},
  {id:'top1m',   e:'🏆', n:'Milyoner',         d:'Toplam 1 milyon simit',         test:s => s.allTime >= 1e6},
  {id:'top1b',   e:'👑', n:'Simit sultanı',    d:'Toplam 1 milyar simit',         test:s => s.allTime >= 1e9},
  {id:'araba1',  e:'🛒', n:'Tekerlek döndü',   d:'İlk seyyar araba',              test:s => (s.gens.araba || 0) >= 1},
  {id:'firin1',  e:'🔥', n:'Fırın yandı',      d:'İlk mahalle fırını',            test:s => (s.gens.firin || 0) >= 1},
  {id:'vapur1',  e:'⛴️', n:'Denize açıldık',   d:'İlk vapur büfesi',              test:s => (s.gens.vapur || 0) >= 1},
  {id:'uzay1',   e:'🚀', n:'Yörüngede simit',  d:'İlk uzay fırını',               test:s => (s.gens.uzay || 0) >= 1},
  {id:'zaman1',  e:'⏳', n:'Zamanın ötesinde', d:'İlk zaman fırını',              test:s => (s.gens.zaman || 0) >= 1},
  {id:'tabla50', e:'🧺', n:'Tabla ordusu',     d:'50 simit tablası',              test:s => (s.gens.tabla || 0) >= 50},
  {id:'araba100',e:'🚚', n:'Araba filosu',     d:'100 seyyar araba',              test:s => (s.gens.araba || 0) >= 100},
  {id:'altin1',  e:'✨', n:'Şanslı gün',       d:'1 altın simit yakala',          test:s => s.goldens >= 1},
  {id:'altin10', e:'🌟', n:'Altın avcısı',     d:'10 altın simit yakala',         test:s => s.goldens >= 10},
  {id:'sip1',    e:'📦', n:'İlk teslimat',     d:'1 toplu siparişi yetiştir',     test:s => s.orders >= 1},
  {id:'sip10',   e:'🚛', n:'Toptancı',         d:'10 toplu siparişi yetiştir',    test:s => s.orders >= 10},
  {id:'ates',    e:'🌋', n:'Kor gibi',         d:'Fırın ateşini sonuna kadar yak', test:s => s.bestHeat >= 1},
  {id:'devret',  e:'🌾', n:'Yeni nesil',       d:'İmparatorluğu bir kez devret',  test:s => s.susam >= 1}];

const CUSTOMERS = [
  {n:'Okul kantini', e:'🏫'}, {n:'Düğün salonu', e:'💒'}, {n:'Vapur iskelesi', e:'⚓'},
  {n:'Derbi maçı', e:'⚽'}, {n:'Belediye', e:'🏛️'}, {n:'Turist kafilesi', e:'📸'}];

const NEWS = ['Vapurdaki martı simidi kaptı, borsa dalgalandı.', 'Uzmanlar uyardı: "Susamsız simit, simit değildir."',
  'Çay ocağı ile stratejik ortaklık imzalandı.', 'Rakip poğaçacılar endişeli.', 'Bir turist simidi "yuvarlak ekmek" dedi, ortalık karıştı.',
  'Kandil simidi talebi rekor kırdı.', 'Simit, uzaydan görülebilen ilk hamur işi oldu.', 'Fırıncılar odası: "Susam fiyatları uçuşta."',
  'Seyyar arabalara trafik ışığı geliyor.', 'Zaman fırınından çıkan simit "yarının tadında" bulundu.'];

// Zamanlamalar
const HEAT_PER_CLICK = .07, HEAT_DECAY = .28, HEAT_MAX_MULT = 2;      // ateş tam iken tık x3
const GOLDEN_LIFE = 10, ORDER_TIME = 45, ORDER_GAP = [80, 140];
