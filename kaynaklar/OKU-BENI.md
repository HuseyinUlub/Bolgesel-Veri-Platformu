# kaynaklar

Veri hattının okuduğu ham veriler. Bu klasördeki dosyalar elle değiştirilmez; düzeltmeler `veri-ekleri/` ve Veri Masası üzerinden yapılır.

| Klasör | İçerik |
|---|---|
| `eski-site/data/` | Eski sitenin (`Desktop\dakaveri\dakaveri\data`) ham veri dosyaları, 3 Kasım 2026 kopyası. `pipeline/build_data.py` varsayılan olarak buradan okur. Eski sayfalar da bu verileri kullanır. |

Ham veri başka bir klasörden okunacaksa: `python pipeline/build_data.py --kaynak <klasör>`.

## degisiklik-gunlugu.csv

Sitenin Hakkında sayfasındaki değişiklik günlüğü ve "son veri güncellemesi" tarihi bu dosyadan üretilir
(`tools/guncellik/guncellik_raporu.py` → `public/veri/guncellik.json`). Sütunlar: `tarih` (YYYY-AA-GG),
`tur` (Veri, Düzeltme ya da Özellik), `baslik`, `aciklama`. Noktalı virgül içeren metinler tırnak içinde yazılır;
dosyayı Excel'de düzenleyip "CSV UTF-8 (noktalı virgülle ayrılmış)" olarak kaydetmek yeterlidir.
"Son veri güncellemesi" en yeni `Veri` satırının tarihidir.
