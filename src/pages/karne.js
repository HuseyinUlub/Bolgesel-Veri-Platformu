/**
 * İl ve Bölge Karnesi: seçilen il ya da Düzey 2 bölgesinin temel göstergeleri tek sayfada (A4, yazdırılabilir).
 * Veri: veri/analiz.json (Analiz Masası ile aynı). Adres: karne.html?birim=TR621 (il) ya da ?birim=TR62 (Düzey 2).
 * İl düzeyinde yayımlanmayan göstergelerde (istihdam, işsizlik, yoksulluk…) ilin bağlı olduğu Düzey 2 bölgesinin değeri
 * yazılır ve işaretlenir.
 */
import '@fontsource/source-sans-3/latin-400.css';
import '@fontsource/source-sans-3/latin-ext-400.css';
import '@fontsource/source-sans-3/latin-600.css';
import '@fontsource/source-sans-3/latin-ext-600.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-ext-400.css';
import '../styles/hikaye.css';
import '../styles/karne.css';
import { SITE } from '../site.config.js';
import { sayi, esc } from '../lib/format.js';
import { AJANSLAR, DUZEY1 } from '../lib/ajanslar.js';

document.getElementById('site-baslik').textContent = SITE.baslik;
const IMG = new URL(`${import.meta.env.BASE_URL}img/`, document.baseURI).href;
document.querySelectorAll('img[src^="/img/"]').forEach((img) => (img.src = IMG + img.src.split('/img/')[1]));

// Karnedeki göstergeler (Analiz Masası'ndaki adlarıyla); tema sırasıyla
const TEMALAR = [
  ['Nüfus ve Toplum', ['Yıllık Nüfus Artış Hızı', 'Net Göç Hızı', 'Ortanca Yaş', 'Doğurganlık Hızı', 'Ortalama Hanehalkı Büyüklüğü', 'Bebek Ölüm Hızı', 'Doğuşta Beklenen Yaşam Süresi']],
  ['Ekonomi ve Üretim', ['Kişi Başına GSYH', 'Kişi Başına GSYH Endeksi (Türkiye=100)', "Türkiye GSYH'si İçindeki Pay", 'Katma Değerde Sektör Payı: Sanayi', 'Katma Değerde Sektör Payı: Tarım, Ormancılık ve Balıkçılık', 'Hizmetler Sektörünün Ekonomi İçindeki Payı', 'Kişi Başına Toplam Mevduat', 'İhracatın İthalatı Karşılama Oranı']],
  ['İstihdam ve Eğitim', ['İstihdam Oranı (15+ yaş)', 'İşsizlik Oranı (15+ yaş)', 'Kadınlarda İşgücüne Katılma Oranı (15+ yaş)', 'Ne Eğitimde Ne İstihdamda Olan Gençler (NEET, OECD)', '15 Yaş ve Üzeri Yüksekokul veya Fakülte Mezunu Oranı', 'Okul Öncesi Net Okullaşma Oranı (3-5 Yaş)', 'Ortaöğretimde Net Okullaşma Oranı']],
  ['Yaşam Koşulları ve Altyapı', ["Yoksulluk Oranı (medyan gelirin %60'ına göre)", 'Medyan Eşdeğer Hanehalkı Kullanılabilir Fert Geliri', 'Bin Kişi Başına Düşen Toplam Hekim Sayısı', 'Yüz Bin Kişi Başına Hastane Yatak Sayısı', 'Sabit Genişbant Abone / Toplam Nüfus', 'Bin Kişi Başına Otomobil Sayısı', 'İçme ve Kullanma Suyu Şebekesi ile Hizmet Verilen Nüfusun Belediye Nüfusu İçindeki Oranı']],
  ['Gelişmişlik Endeksleri', ['SEGE Endeks Değeri', 'Beşeri Kalkınma Endeksi']],
];
const HASSAS = /[iİ]ntihar|[bB]oşanma|[cC]inayet|[sS]uç|[hH]ırsız|[şŞ]iddet|[gG]asp|[yY]aralama|[öÖ]ldürme/;

const nf = (v, d = 0) => sayi(v, d);
const dg = (g, v) => (v == null ? '–' : g.birim === '%' ? `%${nf(v, g.ond)}` : `${nf(v, g.ond)}${g.birim ? ` ${g.birim}` : ''}`);
// eşit değerler aynı sırayı alır; yon -1 ise düşük değer önce
const siraE = (a, yon = 1) => a.map((x) => (x == null ? null : 1 + a.filter((y) => y != null && (yon === -1 ? y < x : y > x)).length));

let V;
const durum = { dz: 'il', kod: null };

async function yukle() {
  const r = await fetch(`${import.meta.env.BASE_URL}veri/analiz.json`);
  if (!r.ok) throw new Error(`analiz.json: ${r.status}`);
  V = await r.json();
  V.B2 = V.bolgeler2 ?? [];
  V.G = new Map(V.gostergeler.map((g) => [g.ad, g]));
}

/** Göstergenin seçili birimdeki son değeri; il verisi yoksa bağlı Düzey 2 bölgesinin değeri */
function satirBilgisi(g, dz, j) {
  const ilY = (g.yillar ?? []).filter((y) => g.deger[y]?.some((v) => v != null));
  const d2Y = Object.keys(g.d2?.deger ?? {}).map(Number).sort((a, b) => a - b);
  if (dz === 'il' && ilY.length) {
    const y = ilY.at(-1), a = g.deger[y];
    return { y, v: a[j], tr: g.tr[y], a, n: a.filter((x) => x != null).length, birim: 'il' };
  }
  if (!d2Y.length) return null;
  const y = d2Y.at(-1), a = g.d2.deger[y];
  const k = dz === 'il' ? V.B2.findIndex((b) => b.k === V.iller[j].k.slice(0, 4)) : j;
  if (k < 0) return null;
  return { y, v: a[k], tr: g.d2.tr?.[y] ?? g.tr?.[y], a, n: a.filter((x) => x != null).length, birim: 'd2', bolge: dz === 'il' ? V.B2[k].k : null, k };
}

function serit(a, v, tr) {
  const vs = a.filter((x) => x != null);
  if (!vs.length || v == null) return '';
  let lo = Math.min(...vs), hi = Math.max(...vs);
  if (lo === hi) { lo -= 1; hi += 1; }
  const x = (t) => 4 + ((t - lo) / (hi - lo)) * 112;
  return `<svg class="k-serit" viewBox="0 0 120 14" aria-hidden="true">${vs.map((t) => `<line x1="${x(t)}" x2="${x(t)}" y1="3" y2="11"/>`).join('')}${tr != null && tr >= lo && tr <= hi ? `<line class="tr" x1="${x(tr)}" x2="${x(tr)}" y1="0" y2="14"/>` : ''}<circle cx="${x(v)}" cy="7" r="4"/></svg>`;
}

function ciz() {
  const { dz } = durum;
  const U = dz === 'il' ? V.iller : V.B2;
  let j = U.findIndex((u) => u.k === durum.kod);
  if (j < 0) { j = dz === 'il' ? U.findIndex((u) => u.a === 'Ankara') : U.findIndex((u) => u.k === 'TR51'); durum.kod = U[j].k; }
  const u = U[j];
  const kisi = dz === 'il' ? 'il' : 'bölge';
  const N = U.length;
  try { history.replaceState(null, '', `?birim=${u.k}`); } catch (e) { /* önemsiz */ }
  document.title = `${dz === 'il' ? u.a : `${u.k} ${u.a}`} Karnesi · ${SITE.baslik}`;

  // başlık bilgileri
  const d2 = dz === 'il' ? u.k.slice(0, 4) : u.k;
  const d1 = d2.slice(0, 3);
  const iller = V.iller.filter((il) => il.k.slice(0, 4) === d2);
  const nufus = dz === 'il' ? u.n : iller.reduce((t, il) => t + (il.n || 0), 0);
  const kaynaklar = new Set();
  const guclu = [];
  let bolgeDegeriVar = false;

  const temalar = TEMALAR.map(([tema, adlar]) => {
    const satirlar = adlar.map((ad) => {
      const g = V.G.get(ad);
      if (!g) return '';
      const s = satirBilgisi(g, dz, j);
      if (!s || s.v == null) return '';
      if (g.kaynak) kaynaklar.add(g.kaynak.replace(/\s*\(.*\)$/, ''));
      const r = siraE(s.a)[s.birim === 'd2' && dz === 'il' ? s.k : j];
      const yonlu = g.yon && s.tr != null && !HASSAS.test(g.ad);
      const iyi = yonlu ? (g.yon === 1 ? s.v > s.tr : s.v < s.tr) : null;
      if (yonlu && s.birim === (dz === 'il' ? 'il' : 'd2')) {
        const rIyi = siraE(s.a, g.yon)[j];
        guclu.push({ ad: g.ad, r: rIyi, n: s.n, oran: (rIyi - 1) / Math.max(1, s.n - 1) });
      }
      const bolgeNot = s.bolge ? `<sup title="İl verisi yayımlanmadığından ${s.bolge} Düzey 2 bölgesinin değeri">B</sup>` : '';
      if (s.bolge) bolgeDegeriVar = true;
      return `<tr>
        <td class="k-ad">${esc(g.ad)}${bolgeNot}</td>
        <td class="k-yil">${s.y}</td>
        <td class="k-say k-deger${iyi === true ? ' iyi' : iyi === false ? ' kotu' : ''}">${dg(g, s.v)}</td>
        <td class="k-say">${dg(g, s.tr)}</td>
        <td class="k-say">${r ?? '–'} / ${s.n}</td>
        <td class="k-dag">${serit(s.a, s.birim === 'd2' && dz === 'il' ? s.a[s.k] : s.v, s.tr)}</td>
      </tr>`;
    }).join('');
    return satirlar ? `<section class="k-tema"><h3>${esc(tema)}</h3><table class="k-tablo">
      <thead><tr><th>Gösterge</th><th>Yıl</th><th class="k-say">${esc(dz === 'il' ? u.a : u.k)}</th><th class="k-say">Türkiye</th><th class="k-say">Sıra</th><th>Dağılım</th></tr></thead>
      <tbody>${satirlar}</tbody></table></section>` : '';
  }).join('');

  guclu.sort((a, b) => a.oran - b.oran);
  const listele = (l) => l.map((o) => `<li>${esc(o.ad)} <span>${o.r}. / ${o.n}</span></li>`).join('');

  // öne çıkan rakamlar
  const rakam = (ad, etiket) => {
    const g = V.G.get(ad); if (!g) return '';
    const s = satirBilgisi(g, dz, j); if (!s || s.v == null) return '';
    return `<div><b>${dg(g, s.v)}</b><span>${esc(etiket)} · ${s.y}${s.bolge ? ` · ${s.bolge}` : ''}</span></div>`;
  };

  // SEGE: endeks değeri yerine sıra gösterilir
  const segeSira = () => {
    const g = V.G.get('SEGE Endeks Değeri'); if (!g) return '';
    const s = satirBilgisi(g, dz, j); if (!s || s.v == null) return '';
    const r = siraE(s.a)[s.birim === 'd2' && dz === 'il' ? s.k : j];
    if (r == null) return '';
    const kapsam = s.bolge ? ` · ${s.bolge}` : '';
    return `<div><b>${r}<small> / ${s.n}</small></b><span>SEGE Sırası · ${s.y}${kapsam}</span></div>`;
  };

  const baglam = dz === 'il'
    ? `Coğrafi bölge: ${esc(V.bolgeler[u.b] ?? '')} · İBBS Düzey 2: ${esc(d2)} (${esc(AJANSLAR[d2]?.[0] ?? '')}) · Düzey 1: ${esc(d1)} ${esc(DUZEY1[d1] ?? '')} · OECD sınıfı: ${esc(V.oecdSinif?.[u.o] ?? '–')}`
    : `İller: ${iller.map((il) => esc(il.a)).join(', ')} · ${esc(AJANSLAR[d2]?.[0] ?? '')} · Düzey 1: ${esc(d1)} ${esc(DUZEY1[d1] ?? '')}`;

  document.getElementById('karne').innerHTML = `
    <header class="k-bas">
      <div>
        <p class="k-ust">${dz === 'il' ? 'İl Karnesi' : 'Düzey 2 Bölge Karnesi'}</p>
        <h1>${esc(dz === 'il' ? u.a : `${u.k} · ${u.a}`)}</h1>
        <p class="k-baglam">${baglam}</p>
      </div>
      <div class="k-nufus"><b>${nf(nufus)}</b><span>Nüfus, ${V.nufusYili ?? 'son yıl'}</span></div>
    </header>
    <div class="k-rakamlar">
      ${rakam('Kişi Başına GSYH', 'Kişi Başına GSYH')}
      ${rakam("Türkiye GSYH'si İçindeki Pay", "Türkiye GSYH'si İçindeki Pay")}
      ${rakam('İşsizlik Oranı (15+ yaş)', 'İşsizlik Oranı')}
      ${rakam('15 Yaş ve Üzeri Yüksekokul veya Fakülte Mezunu Oranı', 'Üniversite Mezunu Oranı')}
      ${segeSira()}
    </div>
    <div class="k-govde">
      <div class="k-tablolar">${temalar}</div>
      <aside class="k-yan">
        <section><h3>Öne çıktığı alanlar</h3><ol>${listele(guclu.slice(0, 5))}</ol></section>
        <section><h3>Gelişim alanları</h3><ol>${listele(guclu.slice(-5).reverse())}</ol></section>
        <section class="k-okuma"><h3>Okuma notu</h3><p>Sıra, değeri en yüksek olandan başlar (${N} ${kisi}). Renkli değerler yönü belli göstergelerde Türkiye değerinden daha iyi (yeşil) ya da daha kötü (kırmızı) durumu gösterir; yönü bağlama göre değişen göstergeler renklendirilmez. Dağılım şeridinde her çizgi bir birimi, nokta seçili birimi, kesikli çizgi Türkiye değerini gösterir.${bolgeDegeriVar ? ' <b>B</b> işaretli satırlarda il verisi yayımlanmadığından ilin bağlı olduğu Düzey 2 bölgesinin değeri ve 26 bölge içindeki sırası verilmiştir.' : ''}</p></section>
      </aside>
    </div>
    <footer class="k-alt">
      <p>Kaynak: ${[...kaynaklar].map(esc).join(', ')}; Hesaplama: Platform. Göstergeler her birinin en son yayımlanan yılına aittir; yıllar satırlarda belirtilmiştir.</p>
      <p>${esc(SITE.baslik)} · ${esc(location.href)} · Oluşturma tarihi: ${new Date().toLocaleDateString('tr-TR')}</p>
      <p>Bu karne yapay zekâ desteğiyle geliştirilen bir platformda otomatik olarak üretilmiştir ve hata içerebilir. Veriler kaynak kurumlara aittir; resmî kullanımlarda kaynak kurumların yayımladığı veriler esas alınmalıdır.</p>
    </footer>`;
}

function secenekler() {
  const U = durum.dz === 'il' ? V.iller : V.B2;
  const sel = document.getElementById('k-birim');
  sel.innerHTML = U.map((u) => [durum.dz === 'il' ? u.a : `${u.k} · ${u.a}`, u.k]).sort((a, b) => a[0].localeCompare(b[0], 'tr'))
    .map(([a, k]) => `<option value="${k}">${esc(a)}</option>`).join('');
  sel.value = durum.kod;
}

yukle().then(() => {
  const kod = new URLSearchParams(location.search).get('birim');
  if (kod && V.B2.some((b) => b.k === kod)) durum.dz = 'd2';
  durum.kod = kod;
  // nüfus yılı: Analiz Masası verisindeki son toplam nüfus yılı
  const ng = V.gostergeler.find((g) => g.ad === 'Yıllık Nüfus Artış Hızı');
  V.nufusYili = ng?.yillar?.at(-1);
  document.getElementById('k-dz').value = durum.dz;
  ciz();
  secenekler();
  document.getElementById('k-dz').addEventListener('change', (e) => {
    const eski = durum.kod;
    durum.dz = e.target.value;
    durum.kod = durum.dz === 'd2' ? eski.slice(0, 4) : (V.iller.find((il) => il.k.slice(0, 4) === eski)?.k ?? null);
    ciz(); secenekler();
  });
  document.getElementById('k-birim').addEventListener('change', (e) => { durum.kod = e.target.value; ciz(); });
  document.getElementById('k-yazdir').addEventListener('click', () => window.print());
  document.getElementById('k-baglanti').addEventListener('click', async () => {
    const d = document.querySelector('.karne-durum');
    try { await navigator.clipboard.writeText(location.href); d.textContent = 'Bağlantı kopyalandı.'; } catch (e) { d.textContent = location.href; }
  });
}).catch((e) => {
  console.error(e);
  document.getElementById('karne').innerHTML = `<p>Veri yüklenemedi: ${esc(e.message)}</p>`;
});
