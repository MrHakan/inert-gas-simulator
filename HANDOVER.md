# Devir notu: arayüz ve 3D model yenilemesi

Bu dosya, işi yeni bir sohbette sürdürecek kişi ya da asistan içindir. 23 Aralık 2026'da yazıldı.
Yenileme bitince silinebilir.

**Hedef:** simülatörün arayüzünü, 3D modellerini ve genel deneyimini baştan ele almak. Eğitim içeriği ve
süreç hesapları doğru çalışmaya devam etmeli.

## 1. Şu anki durum

| Aşama | Durum |
| --- | --- |
| Hata onarımı ([PR #4](https://github.com/MrHakan/inert-gas-simulator/pull/4)) | Yayında |
| 1. Ortak kaynak ([PR #5](https://github.com/MrHakan/inert-gas-simulator/pull/5)) | Yayında |
| 2. Çizim motoru ([PR #6](https://github.com/MrHakan/inert-gas-simulator/pull/6)) | Yayında |
| 3. Modeller ([PR #7](https://github.com/MrHakan/inert-gas-simulator/pull/7)) | Yayında |
| 4. Arayüz ([PR #8](https://github.com/MrHakan/inert-gas-simulator/pull/8)) | Yayında |
| 5. Son kontrol ([PR #9](https://github.com/MrHakan/inert-gas-simulator/pull/9)) | Yayında |

`main`'e giden her değişiklik siteyi otomatik yayınlar.

### Kullanıcının kararları (23 Aralık 2026)

- **Motor:** three.js'in WebGPU sürümü, bütün olanaklarıyla. WebGPU olmayan cihazda WebGL 2'ye düşer.
- **Tek dosya kuralı kalktı.** Site depodan, birden çok dosya olarak çalışır.
- **Görünüm:** gerçekçi ışık ve malzeme, sade renk, kesitte teknik anlatım.
- **İçerik:** iki sürüm eşit özellikte; her sürüm kendi fan, pompa ve basınç değerlerini korur.
- **Yayın:** 2. aşamadan sonra kullanıcı, biten aşamanın PR'ını sormadan birleştirme izni verdi.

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
| `node tools/screens.cjs <klasör> [tr\|en] [webgl]` | Bütün kameraların ve ana ekranların görüntüsünü alır |
| `npm run vendor` | three.js'in kullanılan parçalarını `vendor/three.js` dosyasına paketler (`tools/three-entry.js` değişince) |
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

## 4. Arayüz (4. aşama)

Kargo kontrol odası ekranı gibi: sakin gri zemin, renk yalnızca anlam taşıdığında.

| Renk | Anlamı |
| --- | --- |
| Fildişi levha | Ekipman adı (gemi panolarındaki kazınmış etiketler gibi) |
| Mavi | Seçili olan ya da kumanda edilebilen |
| Sarı, kırmızı | Uyarı, alarm. Ana göstergelerin rengi alarm sisteminden gelir (`src/ui/instruments.js`); alarmı olmayan baca gazı O₂'si ile tank değerleri sınır değere bakar |
| Yeşil | Yalnızca "doğru yanıt", "geçti", "izin verilebilir" |

- **Ders bölmesi** (`renderDock`, `src/ui/lessons.js`): ne yapılacak, hangi ekipmanda, orada hangi değer değişiyor
  (`AT`, `src/ui/instruments.js`). Açılışta pencere çıkmaz; ders notu sağda açılır, sahne görünür kalır.
- **Telefon** (980 px altı): üstte sahne, altında tek panel, en altta dört sekme (`showTab`, `src/ui/view.js`).
- **Tank planı** (`tankPlan`, `src/ui/monitor.js`): tanklar gemideki yerleriyle; izlemede O₂, kumandada branşman valfi.
- **`patch()`** (`src/ui/patch.js`): paneller saniyede birkaç kez çizilir; yalnızca değişen yer güncellenir, odak ve
  tıklama kaybolmaz. Panellere `innerHTML` ile yazmayın.
- **Yazı tipleri ve simgeler** depoda: National Park ve IBM Plex Sans Condensed (`vendor/fonts`), Lucide simgeleri
  (`src/ui/icons.js`). Dış sunucudan hiçbir şey yüklenmez.
- **Yazım:** Türkçe metinlerdeki eksik kesme işaretleri düzeltildi (78 yer). Derslerde ekranı anlatan iki cümle yeni
  ekrana uyarlandı; teknik bilgi değişmedi.

Başlangıçtaki dokuz bulgunun hepsi kapandı: en küçük yazı 12 px, metin karşıtlığı en az 4,5:1, bütün düğmeler
klavyeyle kullanılıyor, 390, 1100 ve 1440 px genişlikte taşma yok, sınav soru soru ilerliyor.

## 5. Bulgular: 3D

Görüntüler: `docs/before/schem.webp` ve `docs/before/ship.webp`.

### Çizim motoru (2. aşama)

- `vendor/three.js`: three.js r188'in WebGPU sürümü, 868 KB (sıkıştırılmış ~245 KB). WebGPU yoksa WebGL 2, o da yoksa
  dersler resimsiz çalışır.
- **Kalite** (`src/engine/render.js`): üç kademe. WebGPU'lu bilgisayar en üstten, telefon ortadan başlar; kareler
  yavaşlarsa bir kademe iner. Deneme için `?quality=0..2` ve `?webgl`.
- **Malzeme** (`src/engine/materials.js`): her yüzey türü için tek malzeme (boya, çelik, paslanmaz, cam boru, su, gaz…).
  Renk ve parlaklık nesneden okunur.
- **Deniz** geminin kesit düzleminde biter, su kesiti görünür. Makine dairesini kapatan eski hata böyle çözüldü.
- **Gaz akışı** (`src/engine/flowfx.js`): borularda ucu akış yönünü gösteren çizgiler, tankta bulut, ventte püskürme.
- **Etiketler:** çakışan etiketlerden önemli olan kalır, ayrıntılar yaklaşınca çıkar.

### Modeller (3. aşama)

Bütün makineler eğitim merkezlerindeki kesilmiş makineler gibi kurulur: gövdeden bir dilim çıkar, kesilen yüzler
kırmızıdır. Kesit düğmesi kapanınca aynı makine kapalı gövdesiyle görünür.

| Dosya | İçindekiler |
| --- | --- |
| `cutaway.js` | Kesit aracı (`Section`): dönel gövde, halka, salyangoz gövde, cıvata; kesik yüzleri kendisi çizer |
| `equipment.js` | Kazan, yıkayıcı, fan, su kilidi, P/V breaker, P/V valfi, vent başlığı, O₂ analizörü |
| `valves.js` | Kelebek, pnömatik ayar, geri tepme ve glob valf. Disk ve gösterge kapalıyken kırmızı, açıkken yeşil |
| `pumps.js`, `igg.js`, `tanks.js` | Türbin, kargo pompası, kondenser, manifold; IGG; tanklar |
| `hull.js` | Gemi: gövde, çift dip, perdeler, yaşam mahalli, baca, baş kasara, pervane, dümen |
| `units.js` | Çok parçalı makineler; tesis ve gemi sahnesi aynı makineyi kullanır (gemidekilerin adı `s` ile başlar) |

- **Su kilidi ve P/V breaker** sıvı kolonları tank basıncıyla hareket eder (1000 mmWG = 1 m su). Bu yalnızca
  gösterimdir (`liquids`, `src/engine/animate.js`); simülasyon bu kolonları okumaz.
- Gemideki valfler tesistekilerin eşidir (`twin`) ve onlarla birlikte açılıp kapanır.
- Borudaki gaz akışı artık kapalı geri tepme valfinde de durur. Simülasyonun debisi zaten böyleydi.
- Modeller genel tiptedir, belirli bir geminin çiziminden alınmadı.

### Başarım (5. aşama)

Ana iş parçacığının kare başına yükü, yazılımla çizen test bilgisayarında, en düşük kalitede ve genel görünümde ölçüldü.

| | 4. aşama | 5. aşama |
| --- | --- | --- |
| Tesis: çizim çağrısı | 502 | 228 |
| Gemi: çizim çağrısı | 303 | 144 |
| Tesis: kare başına işlemci | 7,7 ms | 4,4 ms |

- Gölge haritası yalnızca görüş değişince ve 12 karede bir yenilenir (`followSun`, `src/engine/world.js`).
- Aynı parça birden çok yerdeyse tek seferde çizilir (`each`, `src/engine/scene.js`); kısa borular birleşiktir (`pipes`).
- Küçük iç parçalar (`detail`) kamera uzaktayken çizilmez.

## 6. Kalan işler

Beş aşama da yayında. Açık kalanlar:

- **Gerçek cihazda deneme.** Ekran kartlı bir bilgisayarda ve telefonda kare hızı, dokunmayla kullanım, ekran okuyucu.
  Kare hızı düşük çıkarsa önce tank valflerini (56 parça) birleştirin.
- **İçerik soruları**, 8. bölümde.

## 7. Kurallar

- Simülasyon değerleri ve ders metinlerindeki teknik bilgiler, kullanıcı onayı olmadan değişmez.
- Her değişiklikten sonra `node tests/lessons.mjs`. Test ders oynatıcısının ve `SIM`'in adlarını kullanır; kod
  taşınırsa test de taşınır, gevşetilmez.
- Eski bağlantılar ve kayıtlı ilerleme (localStorage) korunur. Dış sunucudan (CDN) kod yüklenmez.
- Görsel iş, ekran görüntüsüne bakılmadan bitmiş sayılmaz. Taklit telefon gerçek telefon değildir, öyle de yazılmaz.
- Her aşamada kullanıcıya önce/sonra görüntüsü gösterilir.
- Türkçe v3'ü `kptomer-cell` katkı olarak ekledi (PR #3). Projenin kendi lisans dosyası yok; three.js,
  yazı tipleri ve simgelerin lisansları `vendor/` altında.

## 8. Kullanıcıya sorulacaklar

1. Besleme kesilince güverte su kilidi gerçekte ne kadar sürede alarm seviyesine iner?
2. SCN-3'te vakum nasıl oluşsun: kesme arızalı mı olsun, yoksa senaryo pompaların durmasını mı öğretsin?
3. Serbest işletme alıştırmasında (Türkçe `s0`, 1. madde) O₂ analizörünü açıp kalibre etme adımı eksik; onsuz güverte
   izolasyonu kilitli kalıyor. Eklensin mi? İngilizcede var.
4. İngilizce termal nefes dersindeki (`l17b`) basınç örnekleri doğru mu: LOW 200, HIGH 1530, tank P/V 1700 mmWG?
