# Devir notu: arayüz ve 3D model yenilemesi

Bu dosya, işi yeni bir sohbette sürdürecek kişi ya da asistan içindir. 23 Aralık 2026'da yazıldı.
Yenileme bitince silinebilir.

**Hedef:** simülatörün arayüzünü, 3D modellerini ve genel deneyimini baştan ele almak. Eğitim içeriği ve
süreç hesapları doğru çalışmaya devam etmeli.

## 1. Şu anki durum

| Aşama | Durum |
| --- | --- |
| Hata onarımı ([PR #4](https://github.com/MrHakan/inert-gas-simulator/pull/4)) | Yayında |
| 1. Ortak kaynak | PR açık, kullanıcı onayı bekliyor |
| 2–5 | Başlamadı, sıra 6. bölümde |

`main`'e giden her değişiklik siteyi otomatik yayınlar.

### Kullanıcının kararları (23 Aralık 2026)

- **Motor:** three.js'in WebGPU sürümü, bütün olanaklarıyla. WebGPU olmayan cihazda WebGL 2'ye düşer.
- **Tek dosya kuralı kalktı.** Site depodan, birden çok dosya olarak çalışır.
- **Görünüm:** gerçekçi ışık ve malzeme, sade renk, kesitte teknik anlatım.
- **İçerik:** iki sürüm eşit özellikte; her sürüm kendi fan, pompa ve basınç değerlerini korur.

### Denizcilik pratiğine göre varsayımlar

| Varsayım | Yer | Durum |
| --- | --- | --- |
| Yüksek O₂ kesmesi, okuma 30 s sürerse çalışır | `o2TripDly`, `src/plant/common.js` | Onaylandı |
| Beslemesiz güverte su kilidi saatler içinde boşalır (alarm: gaz akarken ~4 saat, dururken ~33 saat) | `sealTgt`, `src/sim/sim.js` | Onaylanmadı, doğru değer soruldu |
| SCN-3: pompaların LOW LOW kesmesi baypas edilmiş | `s3`, `src/lessons/lessons.js` | Onaylanmadı, doğru anlatım soruldu |

## 2. Dosyalar ve araçlar

Klasör düzeni README'de. Kısaca: `src/plant` tesis verisi, `src/text/<dil>` bütün metinler, `src/lessons/lessons.js`
ortak ders mantığı, `src/sim` süreç, `src/models` ile `src/engine` 3D, `src/ui` arayüz. Derleme adımı yoktur.

| Araç | İşi |
| --- | --- |
| `node tests/lessons.mjs` | Bütün dersleri iki sürümde de tarayıcısız oynatır, metinleri denetler (yaklaşık 5 s) |
| `node tools/screens.cjs <klasör> [tr\|en]` | Bütün kameraların ve ana ekranların görüntüsünü alır |
| `docs/before/*.webp` | Yenileme öncesi görüntüler: `schem` (tesis), `ship` (gemi), `ui` (arayüz) |

## 3. Ortak kaynak (1. aşama)

İki ayrı HTML dosyası tek kaynağa indi. Dil (`<html lang>`) ile tesis (`data-plant`) birbirinden bağımsızdır.

| | İngilizce (`ship`) | Türkçe (`generic`) |
| --- | --- | --- |
| Fan kapasitesi | 13.150 m³/h | 8.000 m³/h |
| Kargo pompası | 3.500 m³/h | 4.200 m³/h |
| Basınç LOW / LOW LOW / HIGH (mmWG) | 200 / 100 / 1530 | 100 / 50 / 2000 |
| Tank P/V açma, P/V breaker (mmWG) | 1700, +1890 / −630 | 1400, +2000 / −700 |
| Yalnız bu tesiste | LOW LOW'da 2 dk sonra pompa kesmesi, kontrol havası arızası, kesmede uptake kapanıp vent açılması | — |

- Türkçe sürümün eskisiyle aynı davrandığı 440 anlık kayıtla doğrulandı: süreç değerleri, alarmlar, puanlama ve rapor
  birebir aynı. Tek metin farkı, eklenen "IG kalitesi ve kargo kirlenmesi" dersi.
- İngilizcenin gemisinde IGG verisi yok; 6.000 m³/h genel eğitim değeridir ve derste öyle yazar.
- Ders metinlerindeki sayılar tesise aittir. Bir dili öbür tesisle açmak metinle göstergeyi çeliştirir.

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

## 6. Önerilen sıra

Her aşama ayrı bir PR olsun ve tek başına yayınlanabilsin.

1. **Ortak kaynak.** Bitti, bkz. 3. bölüm.
2. **Çizim motoru.** three.js WebGPU: ışık, gölge, malzeme, deniz ve kamera hatası; modeller aynı kalır. *Bitti sayılır:*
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
- Eski bağlantılar ve kayıtlı ilerleme (localStorage) korunur. Dış sunucudan (CDN) kod yüklenmez.
- Görsel iş, ekran görüntüsüne bakılmadan bitmiş sayılmaz. Taklit telefon gerçek telefon değildir, öyle de yazılmaz.
- Canlıya almadan önce kullanıcıya önce/sonra görüntüsü gösterilir ve onayı alınır.
- Türkçe v3'ü `kptomer-cell` katkı olarak ekledi (PR #3). Depoda lisans dosyası yok; three.js eklenince MIT lisans
  metni de eklenmeli.

## 8. Kullanıcıya sorulacaklar

1. Besleme kesilince güverte su kilidi gerçekte ne kadar sürede alarm seviyesine iner?
2. SCN-3'te vakum nasıl oluşsun: kesme arızalı mı olsun, yoksa senaryo pompaların durmasını mı öğretsin?
3. Serbest işletme alıştırmasında (Türkçe `s0`, 1. madde) O₂ analizörünü açıp kalibre etme adımı eksik; onsuz güverte
   izolasyonu kilitli kalıyor. Eklensin mi? İngilizcede var.
