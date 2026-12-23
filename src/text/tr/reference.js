// Quick reference card.
export default `
<h4>🎯 Kritik Değerler</h4>
<table><tr><th>Parametre</th><th>Değer</th><th>Not</th></tr>
<tr><td>Besleme gazı O₂</td><td><b>≤ %5</b></td><td>Tesis çıkışı</td></tr>
<tr><td>Tank atmosferi O₂</td><td><b>≤ %8</b></td><td>Yasal inert sınırı</td></tr>
<tr><td>Kritik O₂ (teorik)</td><td>%11</td><td>Altında tutuşma olmaz</td></tr>
<tr><td>Tank basıncı</td><td><b>&gt; 100 mmWG</b></td><td>Daima pozitif</td></tr>
<tr><td>Tank P/V valfi</td><td>+1400 / −350 mmWG</td><td>Gemiye göre değişir</td></tr>
<tr><td>P/V breaker</td><td>+2000 / −700 mmWG</td><td>Son koruma</td></tr>
<tr><td>Yüksek gaz sıcaklığı</td><td>&gt; 65°C</td><td>Alarm + kesme</td></tr>
<tr><td>Fan kapasitesi</td><td>≥ %125</td><td>Maks. tahliye debisi</td></tr>
<tr><td>Süpürme hedefi</td><td>HC &lt; %2 hac.</td><td>Havalandırmadan önce</td></tr>
<tr><td>Giriş için</td><td>O₂ %20,9 · HC &lt; %1 LEL</td><td>+ giriş izni</td></tr>
<tr><td>Mast riser çıkış hızı</td><td>≥ 30 m/s</td><td>Yüksek hızlı vent</td></tr>
<tr><td>Yıkayıcı çıkış sıc.</td><td>Deniz suyu +4°C</td><td>Normal çalışma</td></tr></table>

<h4>▶️ Devreye Alma Sırası</h4>
<ol><li>Yıkayıcı su devresi ÇALIŞTIR</li><li>Su kilidi beslemesi AÇ, seviye doğrula</li>
<li>Baca gazı izolasyon valfi AÇ</li><li>Atmosfer vent valfi AÇ · güverte izolasyon KAPALI</li>
<li>Fan ÇALIŞTIR, gaz ayar valfi kısmen aç</li><li>O₂ ≤ %5 DOĞRULA (analizör)</li>
<li>Sıcaklık ve yıkayıcı performansını kontrol et</li><li>Mast riser / vent yolu AÇ</li>
<li>Güverte izolasyon valfi AÇ · vent KAPAT</li><li>Tank branşman valfleri AÇ</li>
<li>Basıncı ayarla, izle ve KAYDET</li></ol>

<h4>⏹️ Durdurma Sırası</h4>
<ol><li>Tank branşmanları KAPAT</li><li>Güverte izolasyon valfi KAPAT (basıncı kilitle)</li>
<li>Atmosfer vent AÇ</li><li>Baca gazı izolasyon valfi KAPAT</li>
<li>Taze hava ile SÜPÜR</li><li>Fanları DURDUR</li>
<li>Yıkayıcı suyunu kapat — <b>su kilidini AÇIK BIRAK</b></li></ol>

<h4>🚨 Alarm ve Kesmeler</h4>
<table><tr><th>Durum</th><th>Alarm</th><th>Otomatik kesme</th></tr>
<tr><td>O₂ &gt; %8</td><td>✔</td><td>✔ (güverte beslemesi kesilir)</td></tr>
<tr><td>Düşük basınç &lt; 100 mmWG</td><td>✔</td><td>—</td></tr>
<tr><td>Yüksek basınç</td><td>✔</td><td>—</td></tr>
<tr><td>Yıkayıcı su kaybı</td><td>✔</td><td>✔</td></tr>
<tr><td>Gaz sıcaklığı &gt; 65°C</td><td>✔</td><td>✔</td></tr>
<tr><td>Fan arızası</td><td>✔</td><td>✔</td></tr>
<tr><td>Su kilidi düşük seviye</td><td>✔</td><td>✔</td></tr>
<tr><td>Kontrol/analizör güç kaybı</td><td>✔</td><td>—</td></tr></table>

<h4>🔄 Operasyon Sıralamaları</h4>
<div class="note"><b>Gaz-free tank → yükleme:</b> İNERTLE (O₂&lt;%8) → yükle<br>
<b>Tahliye sonrası → giriş:</b> SÜPÜR (HC&lt;%2) → GAZDAN ARINDIR (O₂ %20,9) → giriş izni → gir<br>
<b>Seferde:</b> Basıncı izle → düşerse TOPPING-UP<br>
<b>COW:</b> O₂&lt;%8 doğrula → yıka → yıkama sırasında ölçmeye devam et</div>

<h4>⚙️ Kargo Pompaları ve Tank Yerleşimi</h4>
<table><tr><th>Konu</th><th>Değer / Kural</th></tr>
<tr><td>Kargo tankları</td><td>6 çift (1P/1S … 6P/6S) + 2 slop tankı = <b>14 tank</b></td></tr>
<tr><td>Kargo pompaları</td><td>3 × 4.200 m³/h, buhar türbini tahrikli</td></tr>
<tr><td>Stripping pompası</td><td>260 m³/h</td></tr>
<tr><td>Toplam tahliye debisi</td><td>~12.600 m³/h</td></tr>
<tr><td>Gerekli IG kapasitesi</td><td>≥ %125 → ~15.750 m³/h (2 fan × 8.000)</td></tr>
<tr><td>Türbin devri</td><td>~4.300 rpm, governor kontrollü</td></tr>
<tr><td>Bağımlılık zinciri</td><td>Pompa devri → buhar talebi → kazan yükü → baca gazı O₂</td></tr>
<tr><td>Pompalar dururken</td><td><b>Buhar dump</b> aç — yoksa O₂ yükselir</td></tr></table>

<h4>🌡️ Termal Nefes Alma ve İzole Tank</h4>
<table><tr><th>Konu</th><th>Değer / Kural</th></tr>
<tr><td>Sıcaklık → basınç</td><td>Sabit hacimde <b>≈ 34 mmWG / °C</b> (10330 mmWG / 300 K)</td></tr>
<tr><td>Gündüz</td><td>Basınç yükselir → P/V ayarına marj bırak (sefer bandı 700-1000 mmWG)</td></tr>
<tr><td>Gece</td><td>Basınç düşer → 100 mmWG altına inmeden <b>TOPPING-UP</b></td></tr>
<tr><td>İzole tank (valfi kapalı)</td><td>Ana hatla dengelenmez; yalnızca <b>kendi P/V valfi</b> korur. P/V breaker izole tankı korumaz</td></tr></table>

<h4>🔥 İnert Gaz Jeneratörü (IGG)</h4>
<table><tr><th>Konu</th><th>Değer / Kural</th></tr>
<tr><td>Kapasite · O₂</td><td>6.000 m³/h · %1,5-3,5 (kazan yükünden bağımsız)</td></tr>
<tr><td>Başlatma sırası</td><td>Deniz suyu → yakıt → 90 s hava süpürmesi → ateşleme → yük → vent hattında kalite → güverte</td></tr>
<tr><td>Tripler</td><td>Alev kesilmesi · soğutma suyu kaybı · yüksek sıcaklık · düşük yakıt basıncı · elektrik</td></tr>
<tr><td>Fanlar</td><td>IGG çalışırken baca gazı valfi kapalıysa fanlar DURUR — aksi hâlde hava karışır</td></tr></table>

<h4>🧪 H₂S ve Kapalı Mahal Girişi</h4>
<table><tr><th>Parametre</th><th>Sınır</th></tr>
<tr><td>Giriş: O₂ · HC · H₂S · CO</td><td><b>%20,9 · &lt; %1 LEL · &lt; 5 ppm · &lt; 30 ppm</b> (üst / orta / dip)</td></tr>
<tr><td>Güverte H₂S alarmı</td><td>10 ppm → erişim kısıtı, HVAC kapat, rüzgar üstü, dedektör + EEBD</td></tr>
<tr><td>Koku kaybı</td><td>~100 ppm — koku güvenilir uyarı DEĞİLDİR; 500+ ppm ölümcül</td></tr>
<tr><td>İzin</td><td>İzole + kör tapa · sürekli havalandırma · gözcü · haberleşme · kurtarma teçhizatı · onay · süre (8 sa)</td></tr>
<tr><td>Otomatik iptal</td><td>Atmosfer bozulursa, branşman valfi açılırsa veya süre dolarsa → personel derhal çıkar</td></tr></table>

<h4>🔒 Kilitlemeler (interlock)</h4>
<table><tr><th>Komut</th><th>İzin şartı</th></tr>
<tr><td>IG fanı başlat</td><td>Yıkayıcı suyu ≥ %45 · su kilidi ≥ %40 · gaz kaynağı · elektrik · trip yok</td></tr>
<tr><td>Güverte izolasyon aç</td><td>Analizör doğrulanmış (ısınmış + kalibre) · O₂ ≤ %5 (akış varken)</td></tr>
<tr><td>IGG başlat</td><td>Yakıt · deniz suyu · elektrik</td></tr>
<tr><td>Tank branşman valfi aç</td><td>O tank için giriş izni aktif değil</td></tr></table>

<h4>🔔 Alarm Yönetimi</h4>
<div class="note"><b>ONAYLA (ACK)</b> kornayı susturur, alarm koşulu giderilene kadar gösterge kalır · <b>SUSTUR</b> yeni alarma kadar kornayı keser · <b>GEÇMİŞ</b> oluşma / onay / temizlenme saatlerini gösterir. Kritik alarm 10 dakikadan uzun onaysız kalırsa değerlendirme puanı düşer.</div>

<h4>❌ Asla Yapılmayacaklar</h4>
<ul><li>Otomatik kesmeyi baypas etmek</li>
<li>Gaz kalitesi doğrulanmadan güverte izolasyon valfini açmak</li>
<li>Vent yolu kapalıyken tanka gaz basmak</li>
<li>Süpürmeden doğrudan havalandırmak</li>
<li>IGS arızalıyken tahliyeye/COW a devam etmek</li>
<li>Ölçüm yapmadan tanka girmek</li>
<li>IGS durdurulunca su kilidi beslemesini kesmek</li>
<li>Kilitlemeyi (interlock) risk değerlendirmesi olmadan baypas etmek</li>
<li>Alarmı onaylayıp nedenini gidermemek</li>
<li>Giriş izni aktifken branşman valfini açmak</li>
<li>IGG çalışırken baca gazı valfi kapalı fanları çalıştırmak</li></ul>`;
