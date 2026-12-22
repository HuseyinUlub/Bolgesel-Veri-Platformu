"""
donustur.py — TÜİK Dış Ticaret İstatistikleri Veri Tabanı, faaliyet iline göre ihracat (il × ay, USD) →
veri-ekleri/tuik-faaliyet-ihracat.csv

Girdi: kaynaklar/tuik-faaliyet-ihracat/dis-ticaret-veri-tabani-faaliyet-ili-ihracat-2022-2026.xlsx
       (biruni.tuik.gov.tr Dış Ticaret Veri Tabanı → Yıllara göre dış ticaret, faaliyet ili; rapor tarihi 22.12.2026)

Neden: eski sitenin infografik dosyasından gelen "Faaliyet İline Göre İhracat" serisinde 2025 yılı 11 aylıktı
(81 il toplamı 247 milyar $, yıllık 273 milyar $) ve 2024 il değerleri TÜİK'in güncel yayımından farklıydı
(KUZKA ve DOKA bildirimi, Aralık 2026). 2022–2023 değerleri bu dosyayla birebir aynıdır.

Yalnızca 12 ayı tamamlanmış yıllar alınır. Türkiye = bütün satırların toplamı ("Belirsiz" ve gizli veriler dahil);
Düzey 2 ve Düzey 1 = il toplamı. Kişi başına ihracat, aynı yılın yıl sonu (ADNKS) nüfusuyla hesaplanır.
Ticaret Bakanlığı'nın "Faaliyet İllerine Göre İhracat" tablosuyla (2024–2025 yıllık) il bazında denetlendi.

Kullanım: py -X utf8 tools/tuik-faaliyet-ihracat/donustur.py   (sonra: py -X utf8 pipeline/hepsini_olustur.py)
"""
from __future__ import annotations

import csv
import sqlite3
from collections import defaultdict
from pathlib import Path

import openpyxl

KOK = Path(__file__).resolve().parents[2]
GIRDI = KOK / "kaynaklar" / "tuik-faaliyet-ihracat" / "dis-ticaret-veri-tabani-faaliyet-ili-ihracat-2022-2026.xlsx"
CIKTI = KOK / "veri-ekleri" / "tuik-faaliyet-ihracat.csv"
KAYNAK = "Türkiye İstatistik Kurumu, Dış Ticaret İstatistikleri Veri Tabanı (faaliyet iline göre)"
IHR = "Faaliyet İline Göre İhracat (1000 $)"
KB = "Kişi Başına İhracat ($) (Faaliyet İline Göre)"


ADLAR: dict[int, str] = {}


def oku():
    ws = openpyxl.load_workbook(GIRDI, data_only=True, read_only=True).worksheets[0]
    il, tum, aylar = defaultdict(float), defaultdict(float), defaultdict(set)
    yil = None
    for r in ws.iter_rows(min_row=11, values_only=True):
        if r[0] and str(r[0]).isdigit():
            yil = int(r[0])
        if r[1] and str(r[1]).isdigit():
            aylar[yil].add(int(r[1]))
        if r[2] in (None, "") or r[4] is None or not str(r[2]).isdigit():
            continue
        plaka, usd = int(r[2]), float(r[4])
        ADLAR[plaka] = r[3]
        tum[yil] += usd
        if 1 <= plaka <= 81:
            il[(yil, plaka)] += usd
    tam = sorted(y for y, a in aylar.items() if len(a) == 12)
    return il, tum, tam


def main() -> None:
    il, tum, tam = oku()
    db = sqlite3.connect(KOK / "build" / "veri.db")
    # plaka → il kodu (plaka sırası; ad eşleşmesi aşağıda denetlenir)
    ad = {n: g for g, n in db.execute("SELECT geo, name FROM entities WHERE level='province'")}
    plaka = {i + 1: ad[n] for i, n in enumerate(PLAKA_SIRA)}
    sade = lambda x: x.replace("İ", "i").replace("I", "ı").lower().replace("â", "a")
    for p, n in enumerate(PLAKA_SIRA, 1):
        assert sade(ADLAR[p]) == sade(n), (p, ADLAR[p], n)
    out = []
    for y in tam:
        for p, g in plaka.items():
            out.append((g, IHR, y, il[(y, p)] / 1000))
        out.append(("TR", IHR, y, tum[y] / 1000))
    # Düzey 2 / Düzey 1 = il toplamı
    bolge = defaultdict(float)
    for g, ind, y, v in out:
        if len(g) == 5:
            for k in (g[:4], g[:3]):
                bolge[(k, y)] += v
    out += [(k, IHR, y, v) for (k, y), v in bolge.items()]
    # kişi başına ihracat ($) = ihracat / yıl sonu nüfusu
    nuf = {(g, int(t)): v for g, t, v in db.execute(
        "SELECT geo, time, value FROM values_long WHERE indicator='Toplam Nüfus' AND value IS NOT NULL")}
    for g, ind, y, v in list(out):
        if ind == IHR and (g, y) in nuf:
            out.append((g, KB, y, v * 1000 / nuf[(g, y)]))
    with CIKTI.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f, delimiter=";")
        w.writerow(["kod", "gosterge", "kategori", "yil", "deger", "kaynak", "oncelik", "yayin"])
        for g, ind, y, v in sorted(out, key=lambda o: (o[1], o[2], o[0])):
            w.writerow([g, ind, "Dış Ticaret", y, str(round(v, 3 if ind == IHR else 1)).replace(".", ","), KAYNAK, "ek", ""])
    print(f"Tam yıllar: {tam}; Yazıldı: {CIKTI.relative_to(KOK)} ({len(out)} değer)")
    for y in tam:
        print(f"  {y}: 81 il {sum(il[(y, p)] for p in range(1, 82)) / 1e9:.2f} milyar $, Türkiye {tum[y] / 1e9:.2f} milyar $")


PLAKA_SIRA = ["Adana", "Adıyaman", "Afyonkarahisar", "Ağrı", "Amasya", "Ankara", "Antalya", "Artvin", "Aydın", "Balıkesir",
              "Bilecik", "Bingöl", "Bitlis", "Bolu", "Burdur", "Bursa", "Çanakkale", "Çankırı", "Çorum", "Denizli",
              "Diyarbakır", "Edirne", "Elazığ", "Erzincan", "Erzurum", "Eskişehir", "Gaziantep", "Giresun", "Gümüşhane",
              "Hakkâri", "Hatay", "Isparta", "Mersin", "İstanbul", "İzmir", "Kars", "Kastamonu", "Kayseri", "Kırklareli",
              "Kırşehir", "Kocaeli", "Konya", "Kütahya", "Malatya", "Manisa", "Kahramanmaraş", "Mardin", "Muğla", "Muş",
              "Nevşehir", "Niğde", "Ordu", "Rize", "Sakarya", "Samsun", "Siirt", "Sinop", "Sivas", "Tekirdağ", "Tokat",
              "Trabzon", "Tunceli", "Şanlıurfa", "Uşak", "Van", "Yozgat", "Zonguldak", "Aksaray", "Bayburt", "Karaman",
              "Kırıkkale", "Batman", "Şırnak", "Bartın", "Ardahan", "Iğdır", "Yalova", "Karabük", "Kilis", "Osmaniye", "Düzce"]

if __name__ == "__main__":
    main()
