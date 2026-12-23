/* Kullanım ipuçları: her araç sayfası ilk açıldığında sağ altta kısa bir ipucu kartı gösterilir.
 * "Anladım" ile kapatılan kart o tarayıcıda o sayfada bir daha kendiliğinden açılmaz; üst çubuktaki
 * "?" düğmesiyle her zaman yeniden açılabilir. İpuçları değiştirildiğinde SURUM artırılırsa herkese
 * yeniden gösterilir. Bütün sayfalarda aynı. */
(function () {
  var SURUM = 1;
  var IPUCLARI = {
    index: ['Ana Sayfa', [
      'Sayfayı aşağı kaydırdıkça bölümler adım adım açılır; sağdaki görsel metne göre değişir.',
      'İl profilinde bir il seçin; profilin altındaki bağlantıyla ilin yazdırılabilir <b>karnesini</b> açabilirsiniz.',
      'Herhangi bir gösterge, il, bölge ya da ajansı üst çubuktaki <b>Ara</b> düğmesiyle (ya da <kbd>/</kbd> tuşuyla) bulabilirsiniz.',
    ]],
    analiz: ['Analiz Masası', [
      '<b>Gösterge</b> sekmesinde bir gösterge, düzey (il, Düzey 2, Düzey 1, kent, Türkiye) ve yıl seçin; harita ve bulgular kendiliğinden hesaplanır.',
      'Haritada bir birime tıklayınca karşılaştırma paneli açılır ve birim, haritanın altındaki <b>zaman içinde karşılaştırma</b> grafiğine eklenir (en fazla altı).',
      '<b>Değişim</b> görünümü iki yıl arasındaki farkı haritalar. <b>İlişki</b> sekmesi iki göstergeyi karşılaştırır, <b>Yer</b> sekmesi bir ilin ya da bölgenin bütün göstergelerini listeler.',
      'Göstergenin tanımı, kaynağı ve güncelliği <b>Gösterge Künyesi</b>\'ndedir. Görünümü <b>Bağlantıyı Kopyala</b> ile paylaşabilir, PNG, SVG ya da CSV olarak indirebilirsiniz.',
    ]],
    katalog: ['Veri Kataloğu', [
      'Göstergeleri adıyla arayın ya da soldaki tema, düzey, kaynak ve güncellik süzgeçleriyle daraltın.',
      'Her satırdaki <b>Künye</b> düğmesi tanım, kaynak ve güncellik bilgisini; <b>CSV</b> bütün yıl ve bölgeleri indirir; <b>Haritada aç</b> göstergeyi Analiz Masası\'nda açar.',
      'Yalnızca Türkiye düzeyinde yayımlanan Sürdürülebilir Kalkınma göstergeleri varsayılan olarak listelenmez; <b>Kapsam</b> süzgecinden eklenebilir.',
    ]],
    harita: ['Harita Oluşturma', [
      'Düzeyi (ilçe, il, Düzey 2, Düzey 1), göstergeyi ve yılı seçin; <b>Alan</b> ile haritayı bir bölgeye daraltabilirsiniz.',
      'Sınıflama yöntemini, sınıf sayısını, renkleri ve başlığı değiştirebilirsiniz; başlık, lejant ve kaynak haritanın içine yazılır.',
      'Haritayı <b>PNG</b> ya da düzenlenebilir <b>SVG</b> olarak, değerleri <b>CSV</b> tablosu olarak indirin.',
    ]],
    grafik: ['Grafik Oluşturma', [
      '<b>Sıralama</b> seçili yılda birimleri büyükten küçüğe dizer; <b>Zaman</b> seçili birimlerin yıllar içindeki değerini çizgi ya da sütunla gösterir.',
      'Zaman grafiğine en fazla sekiz birim ekleyebilirsiniz; Türkiye değeri isteğe bağlı olarak eklenir ya da kaldırılır.',
      'Başlık ve kaynak grafiğin içine çizilir; grafiği <b>PNG</b>, değerleri <b>CSV</b> olarak indirebilirsiniz.',
    ]],
    karne: ['İl ve Bölge Karnesi', [
      'Karne seçili il ya da bölgenin temel göstergelerini Türkiye değeri ve sırasıyla tek sayfada özetler.',
      '<b>Yazdır / PDF</b> düğmesiyle A4 olarak yazdırabilir ya da PDF kaydedebilirsiniz.',
      'Değerin yanındaki <sup>B</sup> işareti, il düzeyinde verinin bulunmadığı ve ilin bağlı olduğu Düzey 2 bölgesinin değerinin gösterildiğini belirtir.',
    ]],
  };
  var ad = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
  var kayit = IPUCLARI[ad];
  if (!kayit) return;
  var ANAHTAR = 'bvp-ipucu-' + ad + '-' + SURUM;

  function goruldu() { try { return localStorage.getItem(ANAHTAR) === '1'; } catch (e) { try { return sessionStorage.getItem(ANAHTAR) === '1'; } catch (e2) { return false; } } }
  function isaretle() { try { localStorage.setItem(ANAHTAR, '1'); } catch (e) { try { sessionStorage.setItem(ANAHTAR, '1'); } catch (e2) { /* depolama yok */ } } }

  var css = '.ip-kart{position:fixed;right:18px;bottom:18px;z-index:900;width:min(380px,calc(100vw - 36px));background:#fbfaf6;border:1px solid #e3e1da;border-top:3px solid #a0522d;border-radius:8px;box-shadow:0 14px 40px rgba(0,0,0,.16);font-family:"Source Sans 3","Segoe UI",Arial,sans-serif;color:#1f1f1f;padding:14px 16px 12px}' +
    '.ip-kart h2{margin:0 0 2px;font-size:11.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#8a8780}' +
    '.ip-kart h3{margin:0 0 8px;font-size:17px;font-weight:600}' +
    '.ip-kart ol{margin:0;padding:0 0 0 18px;font-size:14px;line-height:1.45}.ip-kart li{margin:0 0 6px}.ip-kart li:last-child{margin:0}' +
    '.ip-kart kbd{font:12px monospace;border:1px solid #d5d3ca;border-radius:3px;padding:0 4px}' +
    '.ip-alt{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px}' +
    '.ip-alt span{font-size:12px;color:#8a8780}' +
    '.ip-alt button{font:600 13px/1 inherit;padding:7px 12px;border-radius:4px;border:1px solid #a0522d;background:#a0522d;color:#fff;cursor:pointer}' +
    '.ip-kapat{position:absolute;top:8px;right:10px;border:0;background:none;font-size:20px;line-height:1;color:#8a8780;cursor:pointer}' +
    '.ip-dugme{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;margin-left:8px;border:1px solid #d5d3ca;border-radius:50%;background:rgba(255,255,255,.75);color:#3b3b3b;font:600 13px/1 inherit;cursor:pointer;flex:none}' +
    '.ip-dugme:hover{border-color:#8a8780}' +
    '.ip-kap{display:inline-flex;align-items:center;flex:none}' +
    '@media (max-width:820px){.ip-dugme{order:2}.ip-kap{order:2;margin-left:auto}.ip-kap .ga-dugme{margin-left:0}}' +
    '@media print{.ip-kart,.ip-dugme{display:none!important}}';

  var kart = null;
  function ac() {
    if (kart) { kart.querySelector('.ip-alt button').focus(); return; }
    kart = document.createElement('section');
    kart.className = 'ip-kart'; kart.setAttribute('role', 'dialog'); kart.setAttribute('aria-label', kayit[0] + ' kullanım ipuçları');
    kart.innerHTML = '<button type="button" class="ip-kapat" aria-label="Kapat">×</button><h2>Nasıl kullanılır?</h2><h3>' + kayit[0] + '</h3>' +
      '<ol>' + kayit[1].map(function (m) { return '<li>' + m + '</li>'; }).join('') + '</ol>' +
      '<div class="ip-alt"><span>Yeniden görmek için üstteki ? düğmesi.</span><button type="button">Anladım</button></div>';
    document.body.appendChild(kart);
    var kapat = function () { isaretle(); kart.remove(); kart = null; };
    kart.querySelector('.ip-kapat').addEventListener('click', kapat);
    kart.querySelector('.ip-alt button').addEventListener('click', kapat);
  }

  function kur() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var cubuk = document.querySelector('.ust-cubuk');
    if (cubuk && !cubuk.querySelector('.ip-dugme')) {
      var d = document.createElement('button');
      d.type = 'button'; d.className = 'ip-dugme'; d.textContent = '?';
      d.title = 'Bu sayfa nasıl kullanılır?'; d.setAttribute('aria-label', 'Kullanım ipuçları');
      d.addEventListener('click', ac);
      var ara = cubuk.querySelector('.ga-dugme'), nav = cubuk.querySelector('.ust-nav');
      if (ara) {
        // Ara ve ? düğmeleri yan yana dursun diye tek kapta toplanır
        var kap = document.createElement('span');
        kap.className = 'ip-kap';
        cubuk.insertBefore(kap, ara);
        kap.appendChild(ara); kap.appendChild(d);
      }
      else if (nav && nav.nextSibling) cubuk.insertBefore(d, nav.nextSibling); else cubuk.appendChild(d);
    }
    if (!goruldu()) setTimeout(ac, 900);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && kart) { kart.querySelector('.ip-kapat').click(); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
})();
