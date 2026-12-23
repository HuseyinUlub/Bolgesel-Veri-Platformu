/* Genel arama: üst çubuktaki "Ara" düğmesi (ya da "/" veya Ctrl+K) bütün sitede gösterge, il, bölge,
 * kalkınma ajansı, kavram ve sayfa arayan bir pencere açar. Gösterge ve bölge listesi ilk açılışta
 * veri/manifest.json'dan okunur. Kavram listesi Kalkınma Okuryazarlığı sayfalarındaki başlıklardır;
 * o sayfalara yeni bölüm eklenirse KAVRAMLAR listesine de eklenmelidir. Bütün sayfalarda aynı. */
(function () {
  var SAYFALAR = [
    ['Ana Sayfa', './', 'İllerin öne çıkan özellikleri, Avrupa karşılaştırması'],
    ['Analiz Masası', 'analiz.html', 'Harita, ilişki ve yer analizi'],
    ['Veri Kataloğu', 'katalog.html', 'Bütün göstergeler, CSV indirme'],
    ['Harita Oluşturma', 'harita.html', 'İl, bölge ve ilçe haritası'],
    ['Grafik Oluşturma', 'grafik.html', 'Sıralama ve zaman serisi grafikleri'],
    ['Kalkınma Okuryazarlığı', 'okuryazarlik.html', 'Kavramlar, yöntem, tuzaklar'],
    ['Hakkında', 'hakkinda.html', 'İBBS, kent-kır tanımları, veri altyapısı'],
    ['Güncellemeler ve Değişiklik Günlüğü', 'hakkinda.html#guncellemeler', 'Son veri güncellemesi'],
    ['İl ve Bölge Karnesi', 'karne.html', 'Yazdırılabilir tek sayfalık özet'],
  ];
  var KAVRAMLAR = [["GSYH ve Kişi Başına GSYH","ok-kavramlar.html#gsyh","Temel Kavramlar"],["Cari Fiyatlar ve Zincirlenmiş Hacim","ok-kavramlar.html#cari-hacim","Temel Kavramlar"],["Satın Alma Gücü Paritesi","ok-kavramlar.html#sgp","Temel Kavramlar"],["İstatistiki Bölge Birimleri","ok-kavramlar.html#ibbs","Temel Kavramlar"],["Kent–Kır Sınıflaması ve İşlevsel Kentsel Alan","ok-kavramlar.html#kent-kir","Temel Kavramlar"],["Katma Değer ve Sektör Payları","ok-kavramlar.html#sektor","Temel Kavramlar"],["İşgücüne Katılım, İstihdam ve İşsizlik Oranları","ok-kavramlar.html#isgucu","Temel Kavramlar"],["Net Göç Hızı","ok-kavramlar.html#goc","Temel Kavramlar"],["Toplam Doğurganlık Hızı ve Ortanca Yaş","ok-kavramlar.html#demografi","Temel Kavramlar"],["Yakınsama","ok-kavramlar.html#yakinsama","Temel Kavramlar"],["Yığılma ve Yoğunlaşma","ok-kavramlar.html#yigilma","Temel Kavramlar"],["Göreli Yoksulluk ve Medyan Gelir","ok-kavramlar.html#yoksulluk","Temel Kavramlar"],["Bileşik Endeks Nasıl Kurulur: SEGE Örneği","ok-olcme.html#sege","Ölçme ve Yöntem"],["Beşeri Kalkınma Endeksi","ok-olcme.html#bke","Ölçme ve Yöntem"],["Gini Katsayısı","ok-olcme.html#gini","Ölçme ve Yöntem"],["Theil Endeksi","ok-olcme.html#theil","Ölçme ve Yöntem"],["Endeks (Türkiye=100), Medyan ve Ortalama","ok-olcme.html#ortalama","Ölçme ve Yöntem"],["Durum Analizinde Gösterge Seçimi","ok-planlama.html#gosterge-secimi","Planlamada Veri Kullanımı"],["Karşılaştırma Grubu Seçimi","ok-planlama.html#karsilastirma","Planlamada Veri Kullanımı"],["Hedef ve İzleme Göstergesi","ok-planlama.html#hedef","Planlamada Veri Kullanımı"],["Veri Yoksa: Vekil Göstergeler","ok-planlama.html#vekil","Planlamada Veri Kullanımı"],["Bölgesel Politikanın Kısa Tarihçesi","ok-politika.html#tarihce","Bölgesel Kalkınma Politikası"],["Kalkınma Ajansları ve Bölge Planları","ok-politika.html#ajanslar","Bölgesel Kalkınma Politikası"],["SEGE ve Teşvik Sistemi","ok-politika.html#sege-tesvik","Bölgesel Kalkınma Politikası"],["Toplam mı, Kişi Başı mı?","ok-tuzaklar.html#toplam-kisi-basi","Veri Okuma Tuzakları"],["Küçük Nüfusun Oynaklığı","ok-tuzaklar.html#kucuk-nufus","Veri Okuma Tuzakları"],["Büyük Alan, Az Nüfus","ok-tuzaklar.html#buyuk-alan","Veri Okuma Tuzakları"],["Korelasyon Nedensellik Değildir","ok-tuzaklar.html#korelasyon","Veri Okuma Tuzakları"],["Bölge Ortalaması ve İl Gerçeği","ok-tuzaklar.html#bolge-ortalamasi","Veri Okuma Tuzakları"],["Seri Kırılmaları, Baz Yılı ve Birim Seçimi","ok-tuzaklar.html#seri-kirilmasi","Veri Okuma Tuzakları"]];
  /* Düzey 2 kodu → kalkınma ajansı adı ve yaygın kısaltması */
  var AJANS = {TR10:['İstanbul Kalkınma Ajansı','İSTKA'],TR21:['Trakya Kalkınma Ajansı','TRAKYAKA'],TR22:['Güney Marmara Kalkınma Ajansı','GMKA'],TR31:['İzmir Kalkınma Ajansı','İZKA'],TR32:['Güney Ege Kalkınma Ajansı','GEKA'],TR33:['Zafer Kalkınma Ajansı','ZAFER'],TR41:['Bursa Eskişehir Bilecik Kalkınma Ajansı','BEBKA'],TR42:['Doğu Marmara Kalkınma Ajansı','MARKA'],TR51:['Ankara Kalkınma Ajansı','ANKARAKA'],TR52:['Mevlana Kalkınma Ajansı','MEVKA'],TR61:['Batı Akdeniz Kalkınma Ajansı','BAKA'],TR62:['Çukurova Kalkınma Ajansı','ÇKA'],TR63:['Doğu Akdeniz Kalkınma Ajansı','DOĞAKA'],TR71:['Ahiler Kalkınma Ajansı','AHİKA'],TR72:['Orta Anadolu Kalkınma Ajansı','ORAN'],TR81:['Batı Karadeniz Kalkınma Ajansı','BAKKA'],TR82:['Kuzey Anadolu Kalkınma Ajansı','KUZKA'],TR83:['Orta Karadeniz Kalkınma Ajansı','OKA'],TR90:['Doğu Karadeniz Kalkınma Ajansı','DOKA'],TRA1:['Kuzeydoğu Anadolu Kalkınma Ajansı','KUDAKA'],TRA2:['Serhat Kalkınma Ajansı','SERKA'],TRB1:['Fırat Kalkınma Ajansı','FKA'],TRB2:['Doğu Anadolu Kalkınma Ajansı','DAKA'],TRC1:['İpekyolu Kalkınma Ajansı','İKA'],TRC2:['Karacadağ Kalkınma Ajansı','KARACADAĞ'],TRC3:['Dicle Kalkınma Ajansı','DİKA']};
  var DUZEY_GEZGIN = { province: 'il', region26: 'duzey2', region12: 'duzey1', fua: 'fua', country: 'tr' };
  var DUZEY_AD = { province: 'İl', region26: 'Düzey 2', region12: 'Düzey 1', fua: 'Kent', country: 'Türkiye', district: 'İlçe' };

  var TRH = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
  function sade(s) {
    return String(s || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, function (c) { return TRH[c]; })
      .replace(/i̇/g, 'i').replace(/[^a-z0-9%]+/g, ' ').trim();
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function qs(o) { return Object.keys(o).map(function (k) { return k + '=' + encodeURIComponent(o[k]); }).join('&'); }

  var css = '.ga-dugme{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;margin-left:14px;border:1px solid #d5d3ca;border-radius:4px;background:rgba(255,255,255,.75);color:#3b3b3b;font:500 12.5px/1 inherit;cursor:pointer;white-space:nowrap}' +
    '.ga-dugme:hover{border-color:#8a8780}.ga-dugme kbd{font:11px/1 monospace;color:#8a8780;border:1px solid #d5d3ca;border-radius:3px;padding:1px 4px}' +
    '.ga-dugme svg{width:14px;height:14px}' +
    '@media (max-width:820px){.ga-dugme{order:2;margin-left:auto;padding:6px 8px}.ust-cubuk .mm-dugme{order:3;margin-left:8px}.ga-dugme kbd,.ga-dugme .ga-y{display:none}}' +
    '.ga-perde[hidden]{display:none!important}' +
    '.ga-perde{position:fixed;inset:0;background:rgba(30,28,24,.38);z-index:1000;display:flex;justify-content:center;align-items:flex-start;padding:9vh 16px 16px}' +
    '.ga-kutu{width:min(680px,100%);max-height:78vh;display:flex;flex-direction:column;background:#fbfaf6;border-radius:8px;box-shadow:0 18px 50px rgba(0,0,0,.22);overflow:hidden;font-family:"Source Sans 3","Segoe UI",Arial,sans-serif;color:#1f1f1f}' +
    '.ga-giris{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #e3e1da}' +
    '.ga-giris input{flex:1;border:0;background:transparent;font:inherit;font-size:18px;outline:none;color:inherit}' +
    '.ga-giris button{border:0;background:none;font:inherit;font-size:13px;color:#6b6860;cursor:pointer}' +
    '.ga-sonuc{overflow:auto;padding:6px 0 10px}' +
    '.ga-grup{padding:10px 16px 4px;font-size:11.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#8a8780}' +
    '.ga-oge{display:flex;gap:10px;align-items:baseline;padding:7px 16px;text-decoration:none;color:inherit;border-left:3px solid transparent}' +
    '.ga-oge.ga-secili,.ga-oge:hover{background:#efede5;border-left-color:#a0522d}' +
    '.ga-ad{flex:1;min-width:0;font-size:15px}.ga-ad mark{background:#f6dd9a;color:inherit;border-radius:2px}' +
    '.ga-ek{font-size:12.5px;color:#6b6860;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:45%}' +
    '.ga-baglar{display:flex;gap:6px;flex-wrap:wrap;padding:0 16px 6px 19px}.ga-baglar a{font-size:12.5px;color:#a0522d}' +
    '.ga-bos,.ga-ipucu{padding:14px 16px;font-size:14px;color:#6b6860}.ga-tum{display:block;padding:8px 16px;font-size:13.5px;color:#a0522d}';

  var M = null, dizin = null, perde, girdi, sonucKutu, secili = -1;

  function dizinKur() {
    dizin = { gosterge: [], yer: [], kavram: [], sayfa: [] };
    M.kategoriler.forEach(function (k) {
      k.gostergeler.forEach(function (g) {
        var dz = ['province', 'region26', 'region12', 'fua', 'country'].filter(function (d) { return g.duzeyler.indexOf(d) >= 0; });
        var href = dz.length ? 'analiz.html?' + qs({ gosterge: g.id, duzey: DUZEY_GEZGIN[dz[0]] }) + '#gosterge'
          : 'harita.html?' + qs({ duzey: 'ilce', kategori: k.ad, gosterge: g.id });
        var yalnizTr = dz.length === 1 && dz[0] === 'country';
        dizin.gosterge.push({ ad: g.ad, ek: k.ad + ' · ' + (g.duzeyler.map(function (d) { return DUZEY_AD[d]; }).filter(Boolean).join(', ')),
          href: href, s: sade(g.ad), t: sade(g.ad + ' ' + k.ad + ' ' + (g.not || '')), agirlik: yalnizTr ? 1 : 0 });
      });
    });
    Object.keys(M.bolgeler).forEach(function (kod) {
      var b = M.bolgeler[kod];
      if (b.duzey === 'province') {
        dizin.yer.push({ ad: b.ad, ek: 'İl · ' + kod + (b.plaka ? ' · plaka ' + b.plaka : ''), s: sade(b.ad), t: sade(b.ad + ' ' + kod + ' ' + (b.plaka || '')),
          baglar: [['Analiz Masası\'nda bütün göstergeleri', 'analiz.html?' + qs({ il: kod }) + '#yer'], ['Karne', 'karne.html?' + qs({ birim: kod })], ['Ana sayfada il profili', './?' + qs({ profil: kod })]] });
      } else if (b.duzey === 'region26') {
        var a = AJANS[kod] || ['', ''];
        dizin.yer.push({ ad: kod + ' · ' + b.ad, ek: 'Düzey 2' + (a[0] ? ' · ' + a[0] : ''), s: sade(kod + ' ' + b.ad), t: sade(kod + ' ' + b.ad + ' ' + a[0] + ' ' + a[1]),
          baglar: [['Analiz Masası\'nda bütün göstergeleri', 'analiz.html?' + qs({ il: kod }) + '#yer'], ['Karne', 'karne.html?' + qs({ birim: kod })]] });
      } else if (b.duzey === 'region12') {
        dizin.yer.push({ ad: kod + ' · ' + b.ad, ek: 'Düzey 1 bölgesi', s: sade(kod + ' ' + b.ad), t: sade(kod + ' ' + b.ad + ' bolgesi'),
          baglar: [['İBBS açıklaması', 'hakkinda.html#ibbs']] });
      }
    });
    KAVRAMLAR.forEach(function (k) { dizin.kavram.push({ ad: k[0], ek: 'Kalkınma Okuryazarlığı · ' + k[2], href: k[1], s: sade(k[0]), t: sade(k[0] + ' ' + k[2]) }); });
    SAYFALAR.forEach(function (p) { dizin.sayfa.push({ ad: p[0], ek: p[2], href: p[1], s: sade(p[0]), t: sade(p[0] + ' ' + p[2]) }); });
  }

  /* Puan: bütün kelimeler metinde geçmeli; adın başında ya da kelime başında geçen daha üstte */
  function puan(o, parcalar) {
    var p = 0;
    for (var i = 0; i < parcalar.length; i++) {
      var q = parcalar[i];
      // kelime başında geçmeli (Türkçe eklerle uyumlu: "işsiz" → "işsizlik"); kelime içi eşleşme sayılmaz
      if ((' ' + o.t).indexOf(' ' + q) < 0) return null;
      if (o.s.indexOf(q) === 0) p += 6;
      else if ((' ' + o.s).indexOf(' ' + q) >= 0) p += 4;
      else if (o.s.indexOf(q) >= 0) p += 2;
    }
    return p - (o.agirlik || 0) * 3 - o.s.length / 200 + 10;
  }
  function bul(liste, parcalar, n) {
    return liste.map(function (o) { return [puan(o, parcalar), o]; }).filter(function (x) { return x[0] != null; })
      .sort(function (a, b) { return b[0] - a[0]; }).slice(0, n).map(function (x) { return x[1]; });
  }
  function vurgula(ad, parcalar) {
    // harf harf sadeleştirilir (uzunluk korunur), sonra kelime başındaki eşleşmeler işaretlenir
    var s = ' ' + Array.prototype.map.call(ad.toLocaleLowerCase('tr'), function (c) {
      c = TRH[c] || c; return /[a-z0-9%]/.test(c) ? c : ' ';
    }).join('');
    if (s.length !== ad.length + 1) return esc(ad);
    var isaret = [];
    parcalar.forEach(function (q) { var i = s.indexOf(' ' + q); while (i >= 0) { for (var j = i; j < i + q.length; j++) isaret[j] = 1; i = s.indexOf(' ' + q, i + q.length); } });
    var out = '', acik = false;
    for (var i = 0; i < ad.length; i++) { if (!!isaret[i] !== acik) { out += isaret[i] ? '<mark>' : '</mark>'; acik = !!isaret[i]; } out += esc(ad[i]); }
    return out + (acik ? '</mark>' : '');
  }

  function ciz() {
    var q = girdi.value, parcalar = sade(q).split(' ').filter(Boolean);
    secili = -1;
    if (!parcalar.length) { sonucKutu.innerHTML = '<p class="ga-ipucu">Gösterge (ör. işsizlik, ihracat), il ya da bölge (ör. Ordu, TR41, BEBKA), kavram (ör. Gini) veya sayfa adı yazın.</p>'; return; }
    if (!dizin) { sonucKutu.innerHTML = '<p class="ga-ipucu">Yükleniyor…</p>'; return; }
    var yer = bul(dizin.yer, parcalar, 6), gost = bul(dizin.gosterge, parcalar, 12), kav = bul(dizin.kavram, parcalar, 5), say = bul(dizin.sayfa, parcalar, 4);
    var toplamG = dizin.gosterge.filter(function (o) { return puan(o, parcalar) != null; }).length;
    var h = '';
    var oge = function (o) {
      return '<a class="ga-oge" href="' + esc(o.href || o.baglar[0][1]) + '"><span class="ga-ad">' + vurgula(o.ad, parcalar) + '</span><span class="ga-ek">' + esc(o.ek) + '</span></a>' +
        (o.baglar ? '<div class="ga-baglar">' + o.baglar.map(function (b) { return '<a href="' + esc(b[1]) + '">' + esc(b[0]) + '</a>'; }).join(' · ') + '</div>' : '');
    };
    if (yer.length) h += '<div class="ga-grup">İller ve bölgeler</div>' + yer.map(oge).join('');
    if (gost.length) h += '<div class="ga-grup">Göstergeler (' + toplamG.toLocaleString('tr-TR') + ')</div>' + gost.map(oge).join('') +
      (toplamG > gost.length ? '<a class="ga-tum" href="katalog.html?' + qs({ q: q.trim(), tr: '1' }) + '">Bütün ' + toplamG.toLocaleString('tr-TR') + ' göstergeyi Veri Kataloğu\'nda gör →</a>' : '');
    if (kav.length) h += '<div class="ga-grup">Kavramlar ve yöntem</div>' + kav.map(oge).join('');
    if (say.length) h += '<div class="ga-grup">Sayfalar</div>' + say.map(oge).join('');
    sonucKutu.innerHTML = h || '<p class="ga-bos">Sonuç bulunamadı. Daha kısa ya da farklı bir kelime deneyin.</p>';
  }

  function ac() {
    if (!perde) kurPencere();
    perde.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    girdi.focus(); girdi.select();
    ciz();
    if (!M) {
      fetch('veri/manifest.json').then(function (r) { return r.json(); }).then(function (m) { M = m; dizinKur(); ciz(); })
        .catch(function () { sonucKutu.innerHTML = '<p class="ga-bos">Arama verisi yüklenemedi.</p>'; });
    }
  }
  function kapat() { if (perde) perde.hidden = true; document.documentElement.style.overflow = ''; }

  function kurPencere() {
    perde = document.createElement('div');
    perde.className = 'ga-perde'; perde.hidden = true;
    perde.innerHTML = '<div class="ga-kutu" role="dialog" aria-modal="true" aria-label="Sitede ara">' +
      '<div class="ga-giris"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b6860" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
      '<input type="search" placeholder="Gösterge, il, bölge, ajans ya da kavram ara" autocomplete="off" spellcheck="false" aria-label="Arama">' +
      '<button type="button" data-kapat>Kapat (Esc)</button></div><div class="ga-sonuc" aria-live="polite"></div></div>';
    document.body.appendChild(perde);
    girdi = perde.querySelector('input'); sonucKutu = perde.querySelector('.ga-sonuc');
    var t;
    girdi.addEventListener('input', function () { clearTimeout(t); t = setTimeout(ciz, 80); });
    perde.addEventListener('click', function (e) { if (e.target === perde || e.target.closest('[data-kapat]')) kapat(); else if (e.target.closest('a')) kapat(); });
    girdi.addEventListener('keydown', function (e) {
      var ogeler = sonucKutu.querySelectorAll('.ga-oge');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!ogeler.length) return;
        secili = (secili + (e.key === 'ArrowDown' ? 1 : -1) + ogeler.length) % ogeler.length;
        ogeler.forEach(function (o, i) { o.classList.toggle('ga-secili', i === secili); });
        ogeler[secili].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        var o = ogeler[secili >= 0 ? secili : 0];
        if (o) { kapat(); location.href = o.href; }
      }
    });
  }

  function kur() {
    var cubuk = document.querySelector('.ust-cubuk');
    if (!cubuk || cubuk.querySelector('.ga-dugme')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var d = document.createElement('button');
    d.type = 'button'; d.className = 'ga-dugme'; d.title = 'Sitede ara (/ ya da Ctrl+K)';
    d.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span class="ga-y">Ara</span><kbd>/</kbd>';
    d.setAttribute('aria-label', 'Sitede ara');
    d.addEventListener('click', ac);
    var nav = cubuk.querySelector('.ust-nav');
    if (nav && nav.nextSibling) cubuk.insertBefore(d, nav.nextSibling); else cubuk.appendChild(d);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && perde && !perde.hidden) { kapat(); return; }
      var yazi = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName) || (document.activeElement && document.activeElement.isContentEditable);
      if ((e.key === '/' && !yazi) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); ac(); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
})();
