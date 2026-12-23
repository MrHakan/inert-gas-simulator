# Devir notu: arayüz ve 3D model yenilemesi

Bu dosya, işi yeni bir sohbette sürdürecek kişi ya da asistan içindir. 23 Aralık 2026'da yazıldı.
Yenileme bitince silinebilir.

**Hedef:** simülatörün arayüzünü, 3D modellerini ve genel deneyimini baştan ele almak. Eğitim içeriği ve
süreç hesapları doğru çalışmaya devam etmeli.

## 1. Şu anki durum

[PR #4](https://github.com/MrHakan/inert-gas-simulator/pull/4) (`claude/phone-and-physics`) **bozuk olanı
onarır, görünümü yenilemez.** Yenileme bunun üstüne kurulmalı. İçindekiler:

- Daha ilk adımda kendini kapatan dersler onarıldı. İngilizcede 37 hedefin 11'ine ulaşılamıyordu.
- Süreç modeli düzeltildi: O₂ > %8 kesmesi, arızalı analizör, atmosfer vent valfi, yavaş cihazda basınç salınımı.
- Telefonda sayfa açılır hale geldi, yan paneller çekmece oldu.
- `_srv.js`, aynı ağdaki herkesin bilgisayardaki herhangi bir dosyayı okumasına izin veriyordu. Artık yalnızca iki
  simülatör sayfasını veriyor.
- `tests/lessons.mjs` eklendi ve yayından önce çalışıyor.

PR birleştirilmediyse yeni dalı `claude/phone-and-physics` üstünden aç, birleştirildiyse `main` üstünden.
`main`'e giden her değişiklik siteyi otomatik yayınlar.

### Denizcilik pratiğine göre onay bekleyen varsayımlar

| Varsayım | Yer |
| --- | --- |
| Yüksek O₂ kesmesi, okuma 30 s sürerse çalışır | `SET.o2TripDly` |
| Beslemesiz güverte su kilidi saatler içinde boşalır | `advance()`, `sealTgt` |
| SCN-3 (İngilizce): pompaların LOW LOW kesmesi baypas edilmiş | `faults.copBypass` |

## 2. Dosyalar ve araçlar

| Dosya | İçerik |
| --- | --- |
| `IGS-3D-Training-Simulator.html` | İngilizce sürüm, 5.600 satır, 348 KB. Gemiye özel değerler. v3 özellikleri yok. |
| `IGS-3D-Egitim-Simulatoru.html` | Türkçe v3, 6.850 satır, 436 KB. Genel eğitim değerleri. |
| `tests/lessons.mjs` | Bütün dersleri tarayıcısız oynatır (yaklaşık 20 s). `node tests/lessons.mjs` |
| `tools/screens.cjs` | Bütün kameraların ve ana ekranların görüntüsünü alır. `node tools/screens.cjs <klasör> [tr\|en]` |
| `docs/before/*.webp` | Yenileme öncesi görüntüler: `schem` (tesis), `ship` (gemi), `ui` (arayüz) |

Her HTML dosyası tek başına çalışır: CSS, WebGL 1 motoru, geometri, simülasyon, dersler ve arayüz içindedir.
Kütüphane yoktur. Kod numaralı bölümlere ayrılmıştır (`BÖLÜM 1…19` / `SECTION 1…19`):

- **2–4** WebGL çekirdeği, geometri üreticileri, sahne, kamera, etiketler
- **5–7** ekipman modelleri, tesis yerleşimi (`buildSchematic`), gemi (`buildShip`)
- **9** süreç simülasyonu (`SIM`), **11** dersler (`COURSE`)
- **15** arayüz, **16–18** animasyon, çizim, ana döngü

## 3. Önce çözülmesi gereken yapı sorunu

İki sürüm aynı motorun ayrı kopyaları. Metinler ayıklandığında bile Türkçede İngilizcede olmayan yaklaşık 1.500
satır kod var. Yenilemeyi iki dosyada ayrı ayrı yapmak işi ikiye katlar ve sürümleri daha da uzaklaştırır.

**Öneri:** ortak kaynak (`src/`) ve bağımlılıksız küçük bir `build.mjs`. Çıktı yine iki adet tek dosyalık,
çevrimdışı çalışan HTML olur; adresler ve dosya adları değişmez. Dil ile tesis verisi ayrı tutulur, çünkü
birbirinden bağımsızdır:

| | İngilizce | Türkçe |
| --- | --- | --- |
| Fan kapasitesi | 13.150 m³/h | 8.000 m³/h |
| Kargo pompası | 3.500 m³/h | 4.200 m³/h |
| Basınç LOW / LOW LOW / HIGH (mmWG) | 200 / 100 / 1530 | 100 / 50 / 2000 |
| Tank P/V açma, P/V breaker (mmWG) | 1700, +1890 / −630 | 1400, +2000 / −700 |
| Yalnız bu sürümde | LOW LOW'da 2 dk sonra pompa kesmesi, kontrol havası arızası, kesmede uptake kapanıp vent açılması | IGG, kilitlemeler, tank başına basınç, ısıl nefes, H₂S, giriş izni, alarm onayı, puanlama, kayıt defteri, kalıcı ilerleme |

Birleşince İngilizce sürüm v3 özelliklerini de alır. README bunu zaten "sonraki iş" olarak vaat ediyor.

## 4. Bulgular: arayüz

Ölçümler Türkçe sürümden, İngilizcesi parantez içinde.

1. **Yazılar çok küçük.** 368 yazının 206'sı 11 pikselin altında, en küçüğü 8 px (271'in 139'u, en küçük 9 px).
2. **Klavyeyle kullanılamıyor.** Ders satırları, modül başlıkları, etiketler ve anahtarlar odaklanamayan öğeler:
   112 adet (105).
3. **Etiketler üst üste biniyor.** Genel görünümde okunmuyorlar. `projectLabels()` çakışma denetimi yapmıyor.
4. **İlk izlenim zayıf.** Genel görünümde tesis ekranın küçük bir kısmını kaplıyor, gerisi boş ızgara. Açılışta da
   sahnenin üstüne ders notu penceresi geliyor.
5. **Bilgi hiyerarşisi yok.** Sağ panel eşit ağırlıkta uzun bir liste. Her şey yeşil ve parlak olduğu için gerçek
   uyarı öne çıkmıyor.
6. **Simgeler emoji.** Üst çubuk, görünüm düğmeleri ve modüller işletim sistemine göre farklı görünüyor.
7. **Çakışmalar.** Renk açıklaması kamera şeridinin altında kalıyor. Yanıcılık diyagramında yazılar üst üste.
   Ekipman kartı ders kartını örtüyor. Masaüstünde "Tahliyeye hazır" düğmesi kesiliyor.
8. **Sınav** 30 soruyu tek uzun sayfada gösteriyor.
9. **Türkçe yazım.** Kesme işareti ve ek hataları var, basit bir taramada 46 adet: "IGS in", "%5 in", "HC yi".

### Hedef

- Bir kargo kontrol odası ekranı gibi: sakin zemin, renk yalnızca durum ve alarm için.
- Ders sırasında ekranda üç şey öne çıksın: şimdi ne yapılacak, bunun tesisteki karşılığı, değişen değer.
- Etiketlerde öncelik ve çakışma çözümü; uzaktan yalnızca ana ekipman, yaklaşınca ayrıntı.
- En küçük yazı 12 px, tek bir SVG simge seti, tam klavye kullanımı, görünür odak, 4,5:1 kontrast.
- Telefonda tek elle kullanılabilen ders akışı.

## 5. Bulgular: 3D

Görüntüler: `docs/before/schem.webp` ve `docs/before/ship.webp`.

**Işık ve malzeme.** İki yönlü ışık, basit parlama ve kenar ışığı var. Gölge, yansıma, ton eşleme yok. Mavi
dolgu ışığı bütün malzemeleri aynı mavi-griye çekiyor; boyalı çelik, paslanmaz ve cam ayırt edilmiyor.

**Hata: deniz, makine dairesini kapatıyor.** Gemi görünümünde `shiper`, `scrubber` ve `pumps` kameraları y = 0,9–4,3
yükseklikten y = −3…−4,5 noktasına bakıyor, deniz yüzeyi ise y = 0'da. Bu kameralarda ekipman görünmüyor.
Kesit tarafında deniz çizilmemeli ya da kameralar kesitin içine alınmalı.

| Model | Sorun | Hedef |
| --- | --- | --- |
| Gemi (`buildShip`) | Düz levha ve kutular; pruva bir kutu, yaşam mahalli üst üste kutular | Tanker formu: yumru baş, borda ve güverte eğimi, köprüüstü, manifold vinci, küpeşte, güverte boruları |
| Valfler (`addValve`) | Hepsi aynı gövde. Yeşil konum göstergesi valften kopuk, havada duruyor | Kelebek, geri tepme ve ayar valfi ayrı ayrı; pnömatik aktüatör; gövdeye bağlı gösterge |
| Yıkayıcı (`geoScrubber*`) | Büyük oranda boş silindir | Venturi girişi, sprey katları, dolgu, demister ve su çıkışı kesitte görünsün |
| Güverte su kilidi (`geoSeal*`) | İç yapı belirsiz | Daldırma borusu ve su seviyesi; geri basınçta suyun nasıl kilitlediği animasyonla |
| P/V breaker (`geoPVBreaker`) | Basit kap | Sıvı kolonu basınçla hareket etsin |
| Fanlar (`geoFan*`) | Fena değil | Kesitte dönen çark, kaplin, emiş kanatları |
| IGG (`geoIGG`) | Kapalıyken neredeyse görünmüyor | Yanma odası, brülör, soğutma ceketi; kapalıyken de okunur gövde |
| Tanklar (`geoTank*`) | Kafes içinde kahverengi blok | Perde ve stringer yapısı, sıvı yüzeyi, COW makinesi, merdiven, seviye ölçer |
| Pompalar ve türbin | Kaba ama tanınıyor | Türbin, şaft ve pompa ilişkisi kesitte |
| Gaz akışı (`updateParticles`) | Büyük, aşırı parlak lekeler; yön anlaşılmıyor | Akış yönü ve debisi okunan, gaz türüne göre renkli çizgi ya da ok |

**Başarım.** Tesis sahnesi 250 parçayı tek tek çiziyor (94'ü saydam, 78 bin üçgen). Yinelenen parçalar için
instancing kullanılmıyor. Gerçek ekran kartında ve telefonda kare hızı ölçülmedi.

### Çizim motoru kararı

- **three.js'i HTML'e gömmek (önerilen).** Gölge, fiziksel malzeme, ortam ışığı, instancing hazır gelir. Mevcut
  geometri üreticileri diziler ürettiği için taşınabilir. Bedeli dosya boyutu; gerçek artış ilk denemede ölçülmeli.
  Çevrimdışı ve tek dosya kuralı korunur, CDN kullanılmaz.
- **Mevcut motoru büyütmek.** Dosya küçük kalır ama gölge, malzeme ve instancing elle yazılır.

## 6. Önerilen sıra

Her aşama ayrı bir PR olsun ve tek başına yayınlanabilsin.

1. **Ortak kaynak.** `src/` + `build.mjs`, İngilizcenin v3'e yükselmesi. *Bitti sayılır:* iki çıktı da testten geçer,
   3. bölümdeki tesis değerleri korunur.
2. **Çizim motoru.** Işık, gölge, malzeme, deniz ve kamera hatası; modeller aynı kalır. *Bitti sayılır:*
   `tools/screens.cjs` görüntülerinde her kamera konusunu gösterir.
3. **Modeller.** Önce derslerin en çok kullandıkları: yıkayıcı, su kilidi, valfler, P/V breaker, tanklar. Sonra gemi,
   en son pompalar ve IGG. *Bitti sayılır:* her model kesitte çalışma ilkesini anlatır.
4. **Arayüz.** Yeni düzen, etiketler, simgeler, ders akışı, sınav, yazım. *Bitti sayılır:* 4. bölümdeki dokuz madde
   kapanır; 390, 1100 ve 1440 px genişlikte taşma yoktur.
5. **Son kontrol.** Başarım, erişilebilirlik, gerçek telefon, README görüntüleri.

## 7. Kurallar

- Simülasyon değerleri ve ders metinlerindeki teknik bilgiler, kullanıcı onayı olmadan değişmez.
- Her değişiklikten sonra `node tests/lessons.mjs`. Test ders oynatıcısının ve `SIM`'in adlarını kullanır; kod
  taşınırsa test de taşınır, gevşetilmez.
- Sayfa çevrimdışı ve tek dosya olarak çalışmaya devam eder. Eski bağlantılar ve kayıtlı ilerleme (localStorage) korunur.
- Görsel iş, ekran görüntüsüne bakılmadan bitmiş sayılmaz. Taklit telefon gerçek telefon değildir, öyle de yazılmaz.
- Canlıya almadan önce kullanıcıya önce/sonra görüntüsü gösterilir ve onayı alınır.
- Türkçe v3'ü `kptomer-cell` katkı olarak ekledi (PR #3). Depoda lisans dosyası yok; three.js gömülürse MIT lisans
  metni de eklenmeli.

## 8. Kullanıcıya sorulacaklar

1. three.js gömülsün mü? (Öneri: evet)
2. Görünüm gerçekçi mi olsun, teknik çizim gibi mi? (Öneri: gerçekçi ışık ve malzeme, sade renk, kesitte teknik anlatım)
3. 1. bölümdeki üç varsayım gemideki pratiğe uyuyor mu?
