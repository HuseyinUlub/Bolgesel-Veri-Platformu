/**
 * Gösterge künyesi: tanım, kaynak, birim, kapsam ve güncellik bilgisi tek kutuda.
 * Güncellik bilgisi tools/guncellik/guncellik_raporu.py'nin ürettiği veri/guncellik.json'dan okunur;
 * dosya yoksa künye güncellik satırları olmadan gösterilir.
 */
import { esc } from './format.js';

const BASE = `${import.meta.env.BASE_URL}veri/`;
let gP;
/** veri/guncellik.json (yüklenemezse null) */
export function guncellik() {
  gP ??= fetch(`${BASE}guncellik.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return gP;
}

const DUZEY_ETIKET = { province: 'İl', region26: 'Düzey 2', region12: 'Düzey 1', district: 'İlçe', fua: 'Kent (OECD)', country: 'Türkiye' };
const DUZEY_SIRA = ['district', 'province', 'region26', 'region12', 'fua', 'country'];
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

/** 2026-12-23 → 23 Aralık 2026 */
export function tarihYaz(iso) {
  if (!iso) return '';
  const [y, a, g] = iso.split('-').map(Number);
  return `${g} ${AY[a - 1]} ${y}`;
}

/** Bir göstergenin güncellik kaydı: { durum, beklenen, sonraki, bulten, eski } ya da null */
export function guncellikKaydi(G, id) {
  const r = G?.g?.[id];
  if (!r) return null;
  return { durum: G.durumlar[r[0]], beklenen: r[1] || null, sonraki: G.metinler[r[2]], bulten: G.metinler[r[3]], eski: !!r[4] };
}

/** Kamuya açık güncellik ifadesi ve rozet sınıfı */
function guncellikMetni(k, son) {
  if (!k) return null;
  switch (k.durum) {
    case 'Güncel':
      return ['iyi', 'Güncel', 'Kaynağın yayımladığı son yıl platformda yer alıyor.'];
    case 'Güncelleme Bekliyor':
    case 'Gecikmiş':
      return ['uyari', 'Daha yeni veri bekleniyor',
        `Platformdaki son yıl ${son}; kaynağın ${k.beklenen} yılı verisini yayımlamış olması bekleniyor. Veri eklendiğinde güncellenecektir.`];
    case 'Dönemsel / Tek Seferlik':
      return ['notr', 'Dönemsel ya da tek seferlik', 'Kaynak bu göstergeyi düzenli aralıklarla yayımlamıyor.'];
    default:
      return null;
  }
}

/**
 * Künye listesi (dl). g: manifest göstergesi; G: guncellik.json; ekNot: kategori notu gibi ek açıklama.
 */
export function kunyeHtml(g, G, { ekNot } = {}) {
  const yillar = g.yillar ?? [];
  const son = yillar.at(-1);
  const k = guncellikKaydi(G, g.id);
  const gm = guncellikMetni(k, son);
  const duzeyler = DUZEY_SIRA.filter((d) => g.duzeyler?.includes(d)).map((d) => DUZEY_ETIKET[d]);
  const satir = (dt, dd) => (dd ? `<div><dt>${dt}</dt><dd>${dd}</dd></div>` : '');
  const kaynakTuru = { 'oecd-ozgun': 'OECD verisi (ulusal kaynaklarda bölge düzeyinde yayımlanmıyor)', 'oecd-ulusal': 'OECD verisi', platform: 'Platform hesaplaması (ulusal verilerden)' }[g.kaynakTuru];
  const eskiMi = k ? k.eski : son && new Date().getFullYear() - son >= 6;
  return `<dl class="kunye">
    ${satir('Tanım ve not', g.not ? esc(g.not) : '')}
    ${satir('Kaynak', esc(g.kaynak ?? '') + (kaynakTuru ? `<br><span class="kunye-ek">${esc(kaynakTuru)}${g.kaynakTuru === 'oecd-ulusal' && g.kaynakAciklama ? `. Ulusal karşılığı: ${esc(g.kaynakAciklama)}` : ''}</span>` : ''))}
    ${satir('Yayın', k?.bulten ? esc(k.bulten) : '')}
    ${satir('Birim', g.birim ? esc(g.birim) : '')}
    ${satir('Bölge düzeyleri', duzeyler.join(', '))}
    ${satir('Yıllar', yillar.length ? `${yillar[0]}${yillar.length > 1 ? `–${son}` : ''} <span class="kunye-ek">(${yillar.length} yıl)</span>` : '')}
    ${satir('Güncellik', gm ? `<span class="kunye-rozet kunye-rozet--${gm[0]}">${gm[1]}</span> ${esc(gm[2])}${eskiMi ? ' <span class="kunye-rozet kunye-rozet--notr">Eski veri</span> Son yılı altı yıldan eski.' : ''}` : (eskiMi ? '<span class="kunye-rozet kunye-rozet--notr">Eski veri</span> Son yılı altı yıldan eski.' : ''))}
    ${satir('Sonraki yayın', k?.sonraki ? `${esc(k.sonraki)} <span class="kunye-ek">(tahmini)</span>` : '')}
    ${satir('Ek not', ekNot ? esc(ekNot) : '')}
    ${G?.veriTarihi ? satir('Platformda son veri güncellemesi', tarihYaz(G.veriTarihi)) : ''}
  </dl>`;
}
