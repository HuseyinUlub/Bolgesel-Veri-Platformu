"""
donustur.py — TÜİK MEDAS il bazında ürün üretimi (bitkisel ve hayvansal) → veri-ekleri/tuik-bitkisel-urun.csv.gz

Girdi: kaynaklar/tuik-bitkisel-urun/*.csv  (biruni.tuik.gov.tr/medas, "Bitkisel Üretim İstatistikleri" ve
       "Hayvancılık İstatistikleri"; Düzey: İBBS3 (il); Rapor → CSV; sütunlar "İl-plaka", satırlar ölçüm|kırılım|yıl).
       Dosya adları: meyve-uretim-*, meyve-agac-*, tahil-uretim-*, tahil-ekilen-*, sebze-uretim-*, hayvan-*.
       MEDAS'ta sorgu başına 50.000 hücre sınırı olduğundan yıllar parçalı indirilir.

Neden: Kalkınma ajansları (D1) bölgeye özgü ürünlerin (fındık, çay, kivi, Antep fıstığı …) il düzeyinde izlenmesini
istedi. Bu konular Aralık 2026 itibarıyla TÜİK SDMX API'ye henüz geçmedi (MEDAS-SDMX geçiş rehberi: "Henüz
Geçmedi"); geçtiklerinde pipeline/donusturuculer/eslemeler/tuik.csv'ye taşınmalıdır.

Ürünler ÜRUNLER tablosunda: CPA kod önekleri toplanır (ör. Üzüm = sofralık + şaraplık + kurutmalık).
Düzey 2, Düzey 1 ve Türkiye = il toplamı (üretim, ağaç sayısı ve alan toplanabilir büyüklüklerdir).
Bir ürün-yıl için hiçbir ilde değer yoksa o yıl yazılmaz; boş hücre 0 sayılmaz.

Kullanım: py -X utf8 tools/tuik-bitkisel-urun/donustur.py   (sonra: py -X utf8 pipeline/hepsini_olustur.py)
"""
from __future__ import annotations

import csv
import gzip
import re
from collections import defaultdict
from pathlib import Path

KOK = Path(__file__).resolve().parents[2]
GIRDI = KOK / "kaynaklar" / "tuik-bitkisel-urun"
CIKTI = KOK / "veri-ekleri" / "tuik-bitkisel-urun.csv.gz"
KAYNAK = "Türkiye İstatistik Kurumu, Bitkisel Üretim İstatistikleri (MEDAS)"
KAYNAK_H = "Türkiye İstatistik Kurumu, Hayvancılık İstatistikleri (MEDAS)"
KATEGORI = "Tarım"

# (dosya öneki, ölçüm adı deseni) → gösterge kalıbı; {u} ürün adı
OLCUM = {  # gösterge adları "Ölçüm: Ürün" biçiminde; katalogda ve seçicide ölçüme göre gruplanır
    "meyve-uretim": "Bitkisel Üretim: {u} (Ton)",
    "meyve-agac": "Meyve Veren Yaşta Ağaç Sayısı: {u}",
    "meyve-alan": "Toplu Meyvelik Alanı: {u} (Dekar)",
    "tahil-uretim": "Bitkisel Üretim: {u} (Ton)",
    "tahil-ekilen": "Ekilen Alan: {u} (Dekar)",
    "sebze-uretim": "Bitkisel Üretim: {u} (Ton)",
}
# yalnız bu ürünlerde yazılan ölçümler (ağaçla değil alanla izlenen ürünler)
SADECE = {"meyve-alan": {"Yaş Çay", "Çilek", "Muz"}}
# ürün adı → CPA kod önekleri (MEDAS kırılım kodu "01.25.33.00.00." biçiminde)
URUNLER = {
    "meyve": {
        "Fındık": ["01.25.33"], "Yaş Çay": ["01.27.12"], "Kivi": ["01.25.11"],
        "Antep Fıstığı": ["01.25.34"], "Kayısı": ["01.24.23.00.01"], "Kiraz": ["01.24.24.00.01"],
        "Zeytin": ["01.26.11", "01.26.12"], "Üzüm": ["01.21."], "Elma": ["01.24.10"], "Ceviz": ["01.25.35"],
        "Portakal": ["01.23.13"], "Mandalina": ["01.23.14"], "Limon": ["01.23.12"], "Muz": ["01.22.12"],
        "İncir": ["01.22.14"], "Çilek": ["01.25.13"],
    },
    "tahil": {
        "Buğday": ["01.11.11", "01.11.12"], "Arpa": ["01.11.31"], "Dane Mısır": ["01.11.20"], "Çeltik": ["01.12.10"],
        "Ayçiçeği": ["01.11.95"], "Kütlü Pamuk": ["01.16.11.00.01"], "Şeker Pancarı": ["01.13.71.00.00"],
        "Patates": ["01.13.51"], "Nohut": ["01.11.73"], "Kırmızı Mercimek": ["01.11.74.00.01"], "Yağlık Gül": ["01.28.30.00.36"],
    },
    "sebze": {"Domates": ["01.13.34"], "Kuru Soğan": ["01.13.43.00.02"]},
}
HAYVAN = {  # Hayvansal Ürün (CPA 2008) kod öneki, birim → gösterge (sitede var olan adlarla aynı)
    ("01.49.21", "Ton"): "Bal Üretimi (Ton)",
    ("01.49.19.01", "Kovan Sayısı"): "Arı Kovanı Sayısı",
}
HKOD = re.compile(r"^(\d\d\.\d\d\.[\d.]*?)\.? \((.*)\) ve (.+)$")

KOD = re.compile(r"(\d\d\.\d\d\.[\d.]*?)\.? \((.*)\) - (.+)$")


def iller():
    """MEDAS sütun başlığı "Ad-plaka" → İBBS il kodu (build/veri.db'deki adlarla, plaka sırasından)."""
    import importlib.util
    import sqlite3
    sp = importlib.util.spec_from_file_location("fi", KOK / "tools" / "tuik-faaliyet-ihracat" / "donustur.py")
    fi = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(fi)
    db = sqlite3.connect(KOK / "build" / "veri.db")
    ad = {n: g for g, n in db.execute("SELECT geo, name FROM entities WHERE level='province'")}
    return {i + 1: ad[n] for i, n in enumerate(fi.PLAKA_SIRA)}


def oku(yol: Path):
    """→ [(kirilim metni, yil, {plaka: deger})]"""
    satirlar = list(csv.reader(yol.open(encoding="utf-8-sig"), delimiter="|"))
    bas = next(r for r in satirlar if r and r[0] == "Satırlar")
    plaka = {j: int(h.rsplit("-", 1)[1]) for j, h in enumerate(bas) if re.search(r"-\d+$", h or "")}
    out, son = [], None
    for r in satirlar:
        if len(r) < 4 or not re.fullmatch(r"\d{4}", r[2] or ""):
            continue
        if r[1]:
            son = r[1]
        d = {}
        for j, p in plaka.items():
            if j < len(r) and r[j] not in ("", None) and 1 <= p <= 81:
                d[p] = float(r[j])
        out.append((son, int(r[2]), d))
    return out


def main() -> None:
    il = iller()
    deger = defaultdict(lambda: defaultdict(float))  # (gösterge, yıl) → plaka → değer
    kaynak = {}
    for yol in sorted(GIRDI.glob("*.csv")):
        on = "-".join(yol.stem.split("-")[:2])
        for kir, yil, d in oku(yol):
            if on.startswith("hayvan"):
                m = HKOD.match(kir or "")
                if not m:
                    continue
                kod = m.group(1) + "."
                for (onek, birim), ad in HAYVAN.items():
                    if kod.startswith(onek) and m.group(3).strip() == birim:
                        for p, v in d.items():
                            deger[(ad, yil)][p] += v
                        kaynak[ad] = KAYNAK_H
                continue
            m = KOD.search(kir)
            if not m or on not in OLCUM:
                continue
            kod = m.group(1) + "."
            grup = on.split("-")[0]
            for ad, onekler in URUNLER[grup].items():
                if any(kod.startswith(o) for o in onekler):
                    break
            else:
                continue
            if on in SADECE and ad not in SADECE[on]:
                continue
            g = OLCUM[on].format(u=ad)
            kaynak[g] = KAYNAK
            for p, v in d.items():
                deger[(g, yil)][p] += v
    # bütün yıllarda Türkiye toplamı 0 olan göstergeler (ör. ağaçla izlenmeyen ürünlerde ağaç sayısı) yazılmaz
    sifir = {g for g in {g for g, _ in deger} if all(sum(d.values()) == 0 for (g2, _), d in deger.items() if g2 == g)}
    out = []
    for (g, yil), d in sorted(deger.items()):
        if not d or g in sifir:
            continue
        bolge = defaultdict(float)
        for p, v in d.items():
            k = il[p]
            out.append((k, g, yil, v))
            bolge[k[:4]] += v
            bolge[k[:3]] += v
            bolge["TR"] += v
        out += [(k, g, yil, v) for k, v in bolge.items()]
    with gzip.open(CIKTI, "wt", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f, delimiter=";")
        w.writerow(["kod", "gosterge", "kategori", "yil", "deger", "kaynak", "oncelik", "yayin"])
        for k, g, yil, v in sorted(out, key=lambda r: (r[1], r[2], r[0])):
            w.writerow([k, g, KATEGORI, yil, f"{v:g}".replace(".", ","), kaynak[g], "ek", ""])
    gs = sorted({r[1] for r in out})
    print(f"{len(out)} satır, {len(gs)} gösterge → {CIKTI.relative_to(KOK)}")
    for g in gs:
        ys = sorted({r[2] for r in out if r[1] == g})
        tr = {r[2]: r[3] for r in out if r[1] == g and r[0] == "TR"}
        print(f"  {g}: {ys[0]}–{ys[-1]}, TR {ys[-1]} = {tr[ys[-1]]:,.0f}")


if __name__ == "__main__":
    main()
