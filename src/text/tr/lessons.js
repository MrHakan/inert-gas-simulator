// Lesson texts. Structure and logic: src/lessons/lessons.js. Step: [title, text] or {q, o:[[option, feedback]]}.
export default {
  m1:['Temel Bilgiler', 'Neden inert gaz gerekli?'],

  l1:{t:'Yangın üçgeni ve tanker atmosferi',
    hud:['Yangın Üçgeni',
      'Yanma için üç unsur gerekir: yakıt, oksijen ve tutuşturucu. IGS oksijeni ortadan kaldırarak üçgeni kırar.'],
    doc:`<h4>Ham petrol tankeri neden inertlenir?</h4>
   <p>Boşaltılmış bir kargo tankında <b>hidrokarbon buharı</b> her zaman bulunur. Bu buhar hava ile karıştığında, belirli bir aralıkta <b>patlayıcı karışım</b> oluşturur. Tanker kazalarının büyük bölümü boş/kısmen boş tanklarda meydana gelmiştir.</p>
   <table><tr><th>Kavram</th><th>Tipik değer (ham petrol)</th><th>Anlamı</th></tr>
   <tr><td>LEL — Alt patlama sınırı</td><td>~%1 hac. HC</td><td>Bu değerin altında karışım fakir, tutuşmaz</td></tr>
   <tr><td>UEL — Üst patlama sınırı</td><td>~%10 hac. HC</td><td>Bu değerin üstünde karışım zengin, tutuşmaz</td></tr>
   <tr><td>Kritik O₂ seviyesi</td><td>%11 hac.</td><td>Bu O₂ altında HC oranı ne olursa olsun tutuşma olmaz</td></tr>
   <tr><td>Emniyet limiti (IGS)</td><td><b>%8 hac. O₂</b></td><td>%11’e emniyet payı eklenmiş yasal sınır</td></tr></table>
   <h4>Yangın üçgeninin kırılması</h4>
   <p>Tutuşturucu kaynağı tamamen ortadan kaldırmak pratikte imkânsızdır: statik elektrik, pirofor demir sülfür, sıcak yüzey, çarpma kıvılcımı her zaman olasıdır. Yakıtı da kaldıramayız — kargo zaten yakıttır. Geriye tek kontrol edilebilir unsur kalır: <b>OKSİJEN</b>.</p>
   <div class="note"><b>IGS’in temel ilkesi:</b> Tank atmosferindeki oksijeni %8’in altına indirerek ve tankı <b>pozitif basınçta</b> tutarak, hava girişini ve yanıcı karışım oluşumunu önlemek.</div>
   <h4>Neden pozitif basınç?</h4>
   <p>Tank atmosferi atmosferden yüksek basınçta tutulursa, herhangi bir açıklıktan içeri <b>hava sızamaz</b>; sızıntı daima dışarı doğru olur. Bu nedenle IGS tanklarda daima <code>&gt; 100 mmWG</code> basınç hedeflenir.</p>
   <div class="note warn"><b>Unutmayın:</b> İnert gaz atmosferi <b>solunamaz</b>. O₂ %8 olan bir tank yangın açısından güvenli, insan için ölümcüldür. Gazdan arındırılmamış tanka giriş kesinlikle yasaktır.</div>`},

  l2:{t:'Yanıcılık diyagramı ve kritik seyrelme',
    hud:['Yanıcılık Diyagramı',
      'HC — O₂ diyagramı üzerinde inertleme, süpürme ve gazdan arındırma yollarını izleyin.'],
    doc:`<h4>Diyagramı okumak</h4>
   <p>Yatay eksen tank atmosferindeki <b>hidrokarbon (%hac.)</b>, dikey eksen <b>oksijen (%hac.)</b> içeriğidir. Üçgen içindeki taralı bölge <b>yanıcı (patlayıcı) bölgedir</b>. Amaç: hiçbir operasyonda bu bölgeden GEÇMEMEK.</p>
   <ul>
   <li><b>A noktası:</b> Taze havalı, gaz-free tank (O₂ %21, HC %0)</li>
   <li><b>B bölgesi:</b> Yüklü/inertlenmiş tank (O₂ &lt;%8, HC yüksek olabilir)</li>
   <li><b>Kritik seyrelme hattı:</b> Bir noktadan taze hava ile seyreltildiğinde izlenen doğru. Bu doğru yanıcı bölgeye TEĞET geçiyorsa tehlikelidir.</li>
   </ul>
   <h4>Doğru sıralama — hayat kurtarır</h4>
   <table><tr><th>Yanlış</th><th>Doğru</th></tr>
   <tr><td>İnert tanka doğrudan taze hava vermek. Seyrelme yolu yanıcı bölgeden geçer.</td>
       <td><b>Önce süpürme (purging)</b> ile HC’yi %2’nin altına indirmek, <b>sonra</b> gazdan arındırma.</td></tr>
   <tr><td>Gaz-free tanka doğrudan kargo almak.</td>
       <td><b>Önce inertleme</b> ile O₂’yi %8’in altına indirmek, sonra yükleme.</td></tr></table>
   <div class="note"><b>Kural:</b> Yanıcı bölgeye girmemenin tek yolu, geçişleri daima <b>inert gaz üzerinden</b> yapmaktır. Hava ↔ hidrokarbon doğrudan geçişi yasaktır.</div>`},

  l3:{t:'İnert gaz kaynakları ve bileşimi',
    hud:['Gaz Kaynağı',
      'Baca gazı en yaygın kaynaktır. Kazan yükü düştükçe fazla hava nedeniyle O₂ yükselir.'],
    doc:`<h4>Üç kaynak tipi</h4>
   <table><tr><th>Kaynak</th><th>O₂ içeriği</th><th>Kullanım</th></tr>
   <tr><td><b>Kazan baca gazı</b> (flue gas)</td><td>%2-5</td><td>Ham petrol tankerlerinde en yaygın. Ücretsiz yan ürün.</td></tr>
   <tr><td><b>İnert gaz jeneratörü</b> (IGG)</td><td>%0,5-2</td><td>Bağımsız yakma ünitesi. Ürün/kimyasal tankerlerde, kazan yükü değişkense.</td></tr>
   <tr><td><b>Azot</b> (N₂ jeneratörü / tank)</td><td>&lt;%0,5</td><td>Kimyasal ve LNG/LPG gemilerinde; yüksek saflık gerekiyorsa.</td></tr></table>
   <h4>Baca gazının tipik bileşimi</h4>
   <dl class="kv">
   <dt>N₂ (azot)</dt><dd>~%77 — ana inert bileşen</dd>
   <dt>CO₂</dt><dd>%12-14</dd>
   <dt>O₂</dt><dd>%2-5 <span class="pill c">kritik parametre</span></dd>
   <dt>SO₂</dt><dd>%0,02-0,3 — yakıt kükürdüne bağlı, korozif</dd>
   <dt>CO, NOx, kurum</dt><dd>eser miktar — yıkayıcıda kısmen giderilir</dd>
   <dt>Sıcaklık</dt><dd>200-350°C (yıkayıcı çıkışında deniz suyu +4°C)</dd></dl>
   <div class="note warn"><b>Kazan yükü ilişkisi:</b> Kazan düşük yükte çalışırken yanma için fazla hava verilir; baca gazındaki O₂ %8-10’a çıkabilir. Bu durumda inert gaz kalitesi bozulur. Çözüm: kazan yükünü artırmak (örn. buhar dump/kondenser devreye almak) veya IGG kullanmak.</div>
   <div class="note dgr"><b>CO tehlikesi:</b> Kötü yanma sırasında baca gazında karbon monoksit artar. CO hem zehirli hem de yanıcıdır; tank atmosfer ölçümlerinde dikkate alınmalıdır.</div>`},

  l4:{t:'Kural gereklilikleri: SOLAS / FSS / ISGOTT',
    hud:['Kural Çerçevesi',
      'SOLAS II-2 Reg.4.5.5, FSS Code Bölüm 15 ve ISGOTT 6 IGS gerekliliklerini tanımlar.'],
    doc:`<h4>Hangi gemilerde zorunlu?</h4>
   <ul>
   <li><b>Ham petrol tankerleri:</b> 8.000 DWT ve üzeri (1 Ocak 2016 sonrası inşa; öncesinde 20.000 DWT).</li>
   <li>Ham petrol ile yıkama (<b>COW</b>) yapan tüm tankerler — istisnasız.</li>
   <li>Parlama noktası &lt;60°C ürün taşıyan tankerler için de kapsam genişlemiştir.</li>
   </ul>
   <h4>Tesis performans gereklilikleri (FSS Code Böl.15)</h4>
   <table><tr><th>Parametre</th><th>Gereklilik</th></tr>
   <tr><td>Besleme gazı O₂</td><td><b>≤ %5 hac.</b></td></tr>
   <tr><td>Tank atmosferi O₂</td><td><b>≤ %8 hac.</b></td></tr>
   <tr><td>Tank basıncı</td><td>Daima <b>pozitif</b> (tipik ≥100 mmWG)</td></tr>
   <tr><td>Fan kapasitesi</td><td>Maks. tahliye debisinin <b>≥ %125</b>’i</td></tr>
   <tr><td>Geri akış bariyeri</td><td>Su kilidi <b>+</b> geri tepme valfi (2 bağımsız)</td></tr>
   <tr><td>O₂ ölçümü</td><td>Sabit, sürekli, <b>kayıt cihazlı</b></td></tr>
   <tr><td>Basınç ölçümü</td><td>Sürekli gösterge + kayıt, KKO’da tekrarlı</td></tr></table>
   <h4>Kayıt ve dokümantasyon</h4>
   <p>Her tankın O₂ içeriği ve güverte basıncı kayıt altına alınır. Kargo operasyon planı, IGS durumunu içerir. Gemi/kıyı emniyet kontrol listesinde (<b>Ship/Shore Safety Checklist</b>) IGS’in çalışır durumda olduğu teyit edilir.</p>
   <div class="note"><b>Denetimde en sık bulgular:</b> O₂ analizörü kalibrasyonsuz, su kilidi seviye alarmı test edilmemiş, P/V breaker sıvı seviyesi düşük, deck main drenajları tıkalı, alarm/trip testleri kayıtsız.</div>`},

  m2:['Sistem Bileşenleri', '3B ekipman turu'],

  l5:{t:'Genel akış şeması — uçtan uca tur',
    hud:['Sistem Turu',
      'Kazandan tanka kadar tüm hattı takip edin. Her durakta ekipman tanıtılır.'],
    steps:[
      ['Baca gazı kaynağı',
       'Kazanın uptake hattından baca gazı alınır. İzolasyon valfi tesisi makine dairesinden ayırır.'],
      ['Yıkayıcı kule',
       'Gaz deniz suyu ile yıkanır: soğutulur, SO₂ ve kurum giderilir. Çıkışta gaz temiz ve soğuktur.'],
      ['İnert gaz fanları',
       'İki santrifüj fan gazı güverteye basar. Kapasite maksimum tahliye debisinin en az %125 idir.'],
      ['Gaz ayar valfi ve vent',
       'Gaz kalitesi doğrulanana kadar gaz güverteye verilmez, atmosfere atılır.'],
      ['Güverte su kilidi',
       'Sistemin en kritik emniyet elemanı: hidrokarbon gazının makine dairesine geri akmasını önler.'],
      ['Geri tepme ve güverte izolasyon valfleri',
       'Su kilidinden sonra mekanik geri tepme valfi ikinci bariyeri oluşturur; güverte izolasyon valfi tesisi hattan ayırır.'],
      ['Güverte ana hattı',
       'İnert gaz tüm kargo tanklarına dağıtılır. Hat üzerinde basınç ölçümü ve O₂ analizörü bulunur.'],
      ['P/V breaker',
       'Sıvı dolgulu son emniyet cihazı; tank P/V valfleri çalışmazsa aşırı basınç ve vakumu önler.'],
      ['Kargo tankları ve P/V valfleri',
       'Her tankın branşman valfi ve kendi P/V emniyet valfi vardır.'],
      ['Mast riser',
       'Yükleme ve gazdan arındırmada büyük hacimli gaz atımı buradan yapılır; çıkış hızı ≥30 m/s’dir.']]},

  l6:{t:'Yıkayıcı kule (Scrubber)',
    hud:['Yıkayıcı Kule',
      '300°C baca gazı, deniz suyu ile yıkanarak soğutulur ve temizlenir.'],
    doc:`<h4>Görevleri</h4>
   <ol><li><b>Soğutma:</b> 200-350°C gaz, deniz suyu sıcaklığının yaklaşık 4°C üstüne indirilir. Aksi hâlde güverte hattı ve tank kaplaması zarar görür.</li>
   <li><b>SO₂ giderme:</b> Kükürt dioksitin %90-95’i yıkanır. SO₂ + su = sülfüröz/sülfürik asit → şiddetli korozyon.</li>
   <li><b>Kurum ve partikül tutma:</b> Kurum tank içinde birikir, temizliği zorlaştırır ve statik elektrik riski oluşturur.</li></ol>
   <h4>İç yapı</h4>
   <ul><li><b>Venturi boğazı:</b> Gaz hızlandırılır, su damlacıkları ile yoğun temas sağlanır.</li>
   <li><b>Püskürtme başlıkları:</b> Kademeli deniz suyu püskürtme.</li>
   <li><b>Dolgu yatağı / çarpma plakaları:</b> Temas yüzeyini artırır.</li>
   <li><b>Demister (damla tutucu):</b> Gazın su damlacığı taşımasını önler; aksi hâlde fanlar ve hat zarar görür.</li>
   <li><b>Bordadan atma:</b> Kirli yıkama suyu MARPOL kurallarına uygun tahliye edilir.</li></ul>
   <h4>İşletme kontrolleri</h4>
   <div class="note"><b>Devreye almadan önce:</b> deniz suyu giriş ve bordadan atma valfleri açık, su akışı/basıncı teyit edilmiş, drenajlar boş, seviye camı temiz, demister tıkanmamış olmalıdır.</div>
   <div class="note dgr"><b>Su kaybı = OTOMATİK KESME.</b> Yıkayıcıya su gelmezse gaz soğutulamaz ve yıkanamaz. Sistem fanları durdurur. Sıcak, asidik gazın güverte hattına gitmesi hat ve tank kaplamasını tahrip eder.</div>`},

  l7:{t:'İnert gaz fanları (Blowers)',
    hud:['IG Fanları',
      'İki santrifüj fan; toplam kapasite maksimum tahliye debisinin en az %125’i.'],
    doc:`<h4>Tasarım</h4>
   <dl class="kv">
   <dt>Adet</dt><dd>Genellikle 2 (biri yedek); bazı gemilerde bir fan taze hava moduna alınabilir</dd>
   <dt>Tip</dt><dd>Santrifüj, korozyona dayanıklı kaplamalı çark</dd>
   <dt>Kapasite</dt><dd>Toplam ≥ maksimum kargo tahliye debisinin <b>%125</b>’i (SOLAS)</dd>
   <dt>Basma basıncı</dt><dd>Tipik 0,10-0,25 bar (1000-2500 mmWG)</dd>
   <dt>Malzeme</dt><dd>Asidik yoğuşmaya dayanıklı; salyangoz gövde epoksi/kauçuk kaplı</dd></dl>
   <h4>İşletme kuralları</h4>
   <ul><li>Fan çalıştırılmadan ÖNCE yıkayıcı su devresi çalışır olmalıdır.</li>
   <li>Fan durdurulduktan sonra gövde taze hava ile süpürülür — asidik yoğuşma korozyonu önlenir.</li>
   <li>İki fan aynı anda çalıştırılabilir (yüksek debi gereken tahliye/gazdan arındırma).</li>
   <li>Fanın durması alarm verir; tahliye sırasında fan kaybı ciddi <b>vakum riski</b> doğurur.</li></ul>
   <div class="note warn"><b>Sık hata:</b> Fanı çalıştırıp gaz ayar valfini tamamen kapalı bırakmak. Gaz gidecek yer bulamaz, fan ısınır ve basınç yükselir. Devreye almada gaz daima atmosfer vent hattından atılır.</div>`},

  l8:{t:'Güverte su kilidi ve geri tepme valfi',
    hud:['Su Kilidi',
      'Hidrokarbon gazının makine dairesine geri akmasını önleyen kritik bariyer.'],
    doc:`<h4>Çalışma prensibi</h4>
   <p>Gaz, daldırma borusu (down-comer) ile su seviyesinin ALTINDAN girer, suyu geçerek yüzeyden çıkar ve kuru taraftan güverte hattına devam eder. Ters yönde (tanktan makine dairesine) bir basınç oluştuğunda su kolonu geçişi <b>fiziksel olarak engeller</b>.</p>
   <h4>Tipler</h4>
   <table><tr><th>Tip</th><th>Özellik</th></tr>
   <tr><td><b>Islak (wet)</b></td><td>En yaygın. Daldırma borusu sürekli suda. Basit ama su taşıma (carry-over) riski var.</td></tr>
   <tr><td><b>Yarı kuru (semi-dry)</b></td><td>Venturi etkisi ile su boşaltılır; su taşıma azalır.</td></tr>
   <tr><td><b>Kuru (dry)</b></td><td>Gaz akarken hazne boşaltılır, akış durunca otomatik dolar. Su taşıma yok.</td></tr></table>
   <h4>Kritik kontroller</h4>
   <ul><li><b>Sürekli su beslemesi</b> — pompa ve hat kontrol edilir.</li>
   <li><b>Seviye alarmı</b> — düşük seviye alarm + otomatik kesme verir; test edilmelidir.</li>
   <li><b>Donma koruması</b> — soğuk iklimde ısıtma/buhar izlemesi şart. Donmuş su kilidi bariyer görevi yapmaz.</li>
   <li><b>Taşma (overflow) hattı</b> açık olmalı; tıkanırsa su seviyesi yükselir ve güverte hattına su taşınır.</li></ul>
   <div class="note dgr"><b>Ölümcül senaryo:</b> Su kilidi seviyesi düşükken tank basıncı IGS tarafından yüksekse, hidrokarbon gazı makine dairesine geçebilir. Makine dairesindeki tutuşturucu kaynaklar (sıcak yüzey, elektrik ekipmanı) ile buluşması patlama demektir. Bu yüzden su kilidi + geri tepme valfi olmak üzere <b>iki bağımsız bariyer</b> zorunludur.</div>`},

  l9:{t:'P/V valfleri, P/V breaker ve mast riser',
    hud:['Basınç Emniyeti',
      'Üç kademeli koruma: tank P/V valfleri → P/V breaker → mast riser.'],
    doc:`<h4>Kademeli basınç koruması</h4>
   <table><tr><th>Kademe</th><th>Cihaz</th><th>Tipik ayar</th><th>Görev</th></tr>
   <tr><td>1</td><td>Mast riser / vent hattı</td><td>Manuel açılır</td><td>Yükleme ve gazdan arındırmada büyük hacim atımı</td></tr>
   <tr><td>2</td><td>Tank P/V valfi</td><td>+1400 / -350 mmWG</td><td>Normal küçük hacim değişimlerini karşılar</td></tr>
   <tr><td>3</td><td><b>P/V breaker</b></td><td>+2000 / -700 mmWG</td><td>P/V valfleri arızalanırsa son koruma</td></tr></table>
   <h4>Neden gerekli?</h4>
   <ul><li><b>Aşırı basınç:</b> Tank üst yapısı, güverte plakası ve hat deforme olur; conta ve kaynaklar patlar.</li>
   <li><b>Vakum:</b> Tank içeri doğru çöker (implosion). Tahliye sırasında IGS beslemesi kesilirse dakikalar içinde oluşabilir.</li>
   <li>Vakum rölyefi açıldığında tanka <b>HAVA girer</b> — atmosfer artık inert değildir. Bu, basınç sorununun ötesinde bir <b>yangın riskidir</b>.</li></ul>
   <div class="note warn"><b>Bakım:</b> P/V breaker sıvı seviyesi ve donma koruması düzenli kontrol edilir. Sıvı buharlaşırsa cihaz koruma sağlamaz. P/V valfleri yapışma/tıkanma açısından periyodik test edilir.</div>`},

  l10:{t:'Enstrümantasyon, alarm ve kesme mantığı',
    hud:['Enstrümantasyon',
      'O₂, basınç ve sıcaklık sürekli izlenir ve kaydedilir.'],
    doc:`<h4>Zorunlu ölçümler</h4>
   <table><tr><th>Ölçüm</th><th>Yer</th><th>Kayıt</th></tr>
   <tr><td>O₂ içeriği</td><td>Fan çıkışı / besleme hattı</td><td><b>Zorunlu</b></td></tr>
   <tr><td>Güverte hattı basıncı</td><td>Güverte ana hattı</td><td><b>Zorunlu</b></td></tr>
   <tr><td>Gaz sıcaklığı</td><td>Yıkayıcı çıkışı / fan basma</td><td>Gösterge + alarm</td></tr>
   <tr><td>Yıkayıcı su akışı</td><td>Yıkayıcı besleme</td><td>Alarm + kesme</td></tr>
   <tr><td>Su kilidi seviyesi</td><td>Deck seal</td><td>Alarm + kesme</td></tr></table>
   <h4>Kalibrasyon</h4>
   <p>O₂ analizörü her kullanımdan önce <b>sıfır (N₂ veya sıfır gazı)</b> ve <b>span (temiz hava %20,9)</b> ile doğrulanır. Numune hattı su tutucu, filtre ve akış göstergesi içerir; numune akışı yoksa okuma geçersizdir.</p>
   <div class="note dgr"><b>Kritik:</b> Kalibre edilmemiş bir analizör "her şey yolunda" gösterebilir. Sabit analizör okuması, portatif cihazla tank atmosferi ölçümü ile <b>çapraz doğrulanmalıdır</b>.</div>`},

  m3:['Çalıştırma Prosedürü', 'Adım adım devreye alma'],

  l11:{t:'Çalıştırma öncesi kontroller',
    hud:['Ön Kontroller',
      'Sistemi çalıştırmadan önce yapılması gereken kontroller. Her adımı uygulayın.'],
    steps:[
      ['Alarm ve kesme testleri',
       'Tüm alarmların ve otomatik kesmelerin test edildiğini, kayıtlarının tutulduğunu doğrulayın. Test edilmemiş bir kesme, olmayan bir kesmedir.'],
      ['O₂ analizörü kalibrasyonu',
       'Sıfır ve span kalibrasyonunu yapın (temiz hava %20,9). Numune hattı akışını, filtreyi ve su tutucuyu kontrol edin.'],
      ['Yıkayıcı su devresi',
       'Deniz suyu giriş ve bordadan atma valflerini açın, pompayı çalıştırın, akış ve basıncı teyit edin. Drenajları boşaltın.'],
      ['Güverte su kilidi',
       'Su beslemesini açın, doğru seviyeyi ve taşma hattının açık olduğunu teyit edin. Soğuk havada ısıtmayı kontrol edin.'],
      ['P/V breaker sıvı seviyesi',
       'Sıvı seviyesini kontrol edin, gerekirse tamamlayın. Donma koruması olmalıdır.'],
      ['Valf konumlarının doğrulanması',
       'Güverte izolasyon valfi KAPALI, atmosfer vent valfi AÇIK, tank branşman valfleri KAPALI. Bu sıralama gaz kalitesi doğrulanmadan güverteye gaz gitmesini önler.'],
      ['Kazan durumu',
       'Kazan yükünün yeterli olduğunu doğrulayın. Düşük yük = fazla hava = yüksek O₂. Gerekirse yükü artırın.'],
      ['Ön kontroller tamam',
       'Sistem devreye alınmaya hazır. Bir sonraki derste adım adım çalıştırma yapılacaktır.']],
    doc:`<h4>Neden bu sıralama?</h4>
   <p>Ön kontroller, sistemin <b>emniyet bariyerlerinin</b> çalışır durumda olduğunu devreye almadan önce garanti eder. Su devreleri gazdan önce hazır olmalıdır; aksi hâlde ilk gaz sıcak ve asidik olarak sisteme girer.</p>
   <div class="note"><b>Altın kural:</b> Güverte izolasyon valfi, gaz kalitesi (O₂ ≤ %5) analizörle DOĞRULANMADAN açılmaz.</div>`},

  l11b:{t:'Kilitlemeler ve soğuk başlatma (siz işletin)',
    hud:['Kilitlemeler',
      'Tesisi KONTROL sekmesinden SİZ başlatın. Kilitlemeler yanlış sıralamayı engeller; her adımda sistemin izin vermesi için ne gerektiğini görün.'],
    steps:[
      ['Soğuk tesis',
       'Sistem sıfırlandı: su devreleri durmuş, O₂ analizörü kapalı, tüm valfler kapalı. Sağ panelde KONTROL sekmesini açın. Bu derste adımları siz uygulayacaksınız; sistem hazır olmadan sonraki adıma geçmez.'],
      ['Önce fanı deneyin',
       'KONTROL → IGS Tesisi → "IG Fanı No.1" anahtarını açmayı deneyin. Kilit sizi durduracak ve nedenini olay kaydına yazacak: yıkayıcı su akışı yok. Gerçek tesiste de fan, su devreleri hazır olmadan çalışmaz.'],
      ['Yıkayıcı su pompası',
       '"Yıkayıcı su pompası" anahtarını açın ve Yıkayıcı Suyu göstergesinin %45 üstüne çıkmasını bekleyin.'],
      ['Güverte su kilidi',
       '"Su kilidi beslemesi" anahtarını açın. Seviye %40 altındaysa fan kilidi açılmaz; su kilidi tanklardan makine dairesine geri akışı önleyen bariyerdir.'],
      ['O₂ analizörü',
       '"O₂ Analizörü" grubundan analizör gücünü açın. Isınma yaklaşık 15 dakika sürer; ısınınca "Kalibre et" ile sıfır/span kalibrasyonu yapın. Doğrulanmamış analizörle güverte izolasyonu açılamaz.'],
      ['Gaz kaynağı ve vent yolu',
       'Baca gazı izolasyon valfini AÇIN, atmosfer vent valfini AÇIN, güverte izolasyon valfi KAPALI kalsın. Kazan yükü için buhar dump valfini %90 açın.'],
      ['Fanı çalıştırın',
       'Şimdi "IG Fanı No.1" kilide takılmadan çalışır. Gaz ayar valfini yaklaşık %60 açın; gaz vent hattından atmosfere gidiyor, kalite doğrulanıyor.'],
      ['Kaliteyi bekleyin',
       'Besleme O₂ %5’in altına inene kadar güverte izolasyonu KİLİTLİDİR. Erken açmayı deneyin ve kilit mesajını okuyun. Kazan yükü düşükse buhar dump ile yükseltin.'],
      ['Güverteye verin',
       'Mast riser valfini AÇIN (yer değiştiren gazın çıkış yolu), sonra güverte izolasyon valfini AÇIN ve vent valfini KAPATIN.'],
      ['Tank branşmanları',
       '"Kargo AÇ" ile kargo tanklarının branşman valflerini açın. İnertleme başladı; güverte basıncını 100 mmWG üstünde tutun.'],
      ['Tamamlandı',
       'Tesisi, kilitlemelerin izin verdiği doğru sırayla devreye aldınız. Eğitmen "Kilitlemeleri BAYPAS et" anahtarı ile kilitleri kaldırabilir — ama her baypas oturum puanından düşer ve gerçek gemide disiplin cezası sebebidir.']],
    doc:`<h4>Kilitlemeler (interlock) neyi engeller?</h4>
   <table><tr><th>Komut</th><th>İzin şartı</th><th>Neden</th></tr>
   <tr><td><b>IG fanı başlat</b></td><td>Yıkayıcı su akışı ≥ %45 · su kilidi seviyesi ≥ %40 ve beslemesi açık · gaz kaynağı (baca gazı valfi açık veya IGG çalışıyor) · elektrik · trip yok</td><td>Sıcak, asidik gaz susuz yıkayıcıya giremez; su kilidi bariyeri hazır olmalı</td></tr>
   <tr><td><b>Güverte izolasyon aç</b></td><td>Akış varken: analizör doğrulanmış (ısınmış + kalibre) ve besleme O₂ ≤ %5</td><td>Kalitesiz gaz tank atmosferini bozar; bilinmeyen kalite de kabul edilmez</td></tr>
   <tr><td><b>IGG başlat</b></td><td>Yakıt beslemesi · deniz suyu (soğutma/yıkama) · elektrik</td><td>Susuz jeneratör aşırı ısınır; yakıtsız ateşleme trip eder</td></tr>
   <tr><td><b>Tank branşman valfi aç</b></td><td>O tank için kapalı mahal giriş izni AKTİF değil</td><td>İçeride personel varken tanka inert gaz verilemez</td></tr></table>
   <div class="note warn"><b>Baypas:</b> Kilitlemeler eğitmen tarafından kaldırılabilir (arıza durumunda gerçek tesiste de mümkündür), ancak yalnızca yazılı risk değerlendirmesi ve kaptan onayı ile. Simülatörde her baypas puan düşürür.</div>
   <div class="note"><b>Sürekli korumalar ayrıdır:</b> Yıkayıcı su kaybı, aşırı sıcaklık, su kilidi seviye kaybı ve O₂ > %8 kesmeleri (FSS Code) kilitlemelerden bağımsız olarak her zaman aktiftir.</div>`},

  l12:{t:'Sistemin devreye alınması',
    hud:['Devreye Alma',
      'Gerçek sıralamayı takip edin. Adımları sırayla uygulayın; sistem tepkilerini enstrüman panelinden izleyin.'],
    steps:[
      ['1 — Yıkayıcı su pompasını çalıştır',
       'Gazdan ÖNCE su. Yıkayıcıya su gelmeden baca gazı alınmaz.'],
      ['2 — Su kilidi beslemesini aç',
       'Su kilidi seviyesi normale gelene kadar bekleyin. Seviye alarmının temizlendiğini görün.'],
      ['3 — Baca gazı izolasyon valfini aç',
       'Kazan uptake hattından gaz alınmaya başlanır. Hat ısınır. Buhar dump kazanı yükte tutar; böylece baca gazı O₂ değeri düşük kalır.'],
      ['4 — Atmosfer vent valfini aç',
       'Gaz güverteye değil, atmosfere yönlendirilir. Kalite doğrulanana kadar bu böyle kalır.'],
      ['5 — İnert gaz fanını çalıştır',
       'Fan No.1 devreye alınır. Gaz ayar valfi kısmen açılır.'],
      ['6 — Gaz kalitesini doğrula',
       'O₂ analizörünü izleyin. Besleme O₂ değeri %5’in ALTINA inmelidir. Sistem stabilize olurken bekleyin.'],
      ['7 — Sıcaklık ve yıkayıcı performansını kontrol et',
       'Gaz sıcaklığı deniz suyu +4°C civarında olmalı. Yüksek sıcaklık yıkayıcı sorununa işaret eder.'],
      ['8 — Mast riser valfini aç',
       'Tanklara gaz basmadan önce yer değiştiren gazın çıkış yolu açılmalıdır. Aksi hâlde basınç hızla yükselir.'],
      ['9 — Güverte izolasyon valfini aç',
       'Gaz kalitesi doğrulandı; artık güverte hattına gaz verilebilir. Geri tepme valfi otomatik açılır.'],
      ['10 — Tank branşman valflerini aç',
       'İnertlenecek tankların branşman valfleri açılır. Gaz akışını 3B sahnede izleyin.'],
      ['11 — Gaz ayar valfi ile basıncı ayarla',
       'Güverte basıncını pozitif ve kontrollü tutun. Hedef: 100 mmWG üzerinde stabil çalışma.'],
      ['12 — Normal işletme',
       'Sistem devrede. O₂, basınç ve sıcaklık sürekli izlenir ve kaydedilir. Tank atmosferlerinin inertlenmesini trend grafiğinden takip edin.']],
    doc:`<h4>Sıralamanın mantığı</h4>
   <ol><li><b>Su → Gaz:</b> Su devreleri daima gazdan önce.</li>
   <li><b>Kalite → Teslim:</b> O₂ ≤ %5 doğrulanmadan güverte izolasyon valfi açılmaz.</li>
   <li><b>Çıkış → Giriş:</b> Tanka gaz basmadan önce yer değiştiren gaz için çıkış yolu (mast riser) açılır.</li>
   <li><b>Kademeli açma:</b> Valfler ani değil, kademeli açılır; basınç şoku ve tank yapısal zorlanması önlenir.</li></ol>
   <div class="note dgr"><b>Sık yapılan hata:</b> Mast riser kapalıyken tank branşmanlarını açmak. Basınç hızla P/V valf ayarına çıkar, valfler kalkar ve yüksek basınç alarmı verir. Simülasyonda 8. adımı atlayıp deneyin — sonucu enstrüman panelinde görün.</div>`},

  l13:{t:'Normal durdurma prosedürü',
    hud:['Durdurma',
      'Tanklardaki pozitif basıncı koruyarak sistemi emniyetle durdurun.'],
    steps:[
      ['1 — Tank branşman valflerini kapat',
       'Tanklar hedef basınç ve O₂ değerine ulaştı; branşmanlar kapatılır.'],
      ['2 — Güverte izolasyon valfini kapat',
       'Tanklardaki pozitif basınç kilitlenir. Bu, tesis durduktan sonra da atmosferin korunmasını sağlar.'],
      ['3 — Atmosfer vent valfini aç',
       'Fan hâlâ çalışırken gaz atmosfere yönlendirilir.'],
      ['4 — Baca gazı izolasyon valfini kapat',
       'Gaz kaynağı kesilir. Fanlar bir süre daha çalışarak sistemi süpürür.'],
      ['5 — Fanları taze hava ile süpür',
       'Fan ve hattaki asidik yoğuşma temizlenir — korozyonu önlemek için ZORUNLU adımdır.'],
      ['6 — Fanları durdur',
       'Süpürme tamamlandı, fanlar durdurulur.'],
      ['7 — Yıkayıcı su devresini kapat, su kilidini AÇIK BIRAK',
       'Yıkayıcı pompası durdurulur ve drenajlar açılır. Güverte su kilidi beslemesi ise DAİMA açık kalır — bariyer görevi devam eder.']],
    doc:`<div class="note dgr"><b>Asla unutmayın:</b> IGS durdurulsa bile <b>güverte su kilidi beslemesi devrede kalır</b>. Su kilidi, tanklar inertken tek başına duran geri akış bariyeridir. Ayrıca tanklarda pozitif basınç korunur — basınç düşerse topping-up gerekir.</div>
   <h4>Durdurma sonrası izleme</h4>
   <ul><li>Güverte hattı basıncı düzenli kaydedilir; 100 mmWG altına düşerse takviye (topping-up) yapılır.</li>
   <li>Yıkayıcı ve hat drenajları boşaltılır — asidik su birikimi korozyon yapar.</li>
   <li>Fanlar süpürülmeden bırakılırsa çark ve gövde birkaç hafta içinde korozyona uğrar.</li></ul>`},

  l13b:{t:'IGG ile işletme (kazan devre dışı)',
    hud:['İnert Gaz Jeneratörü',
      'Kazan soğukken kaynak yok. Bağımsız yakma ünitesi IGG devreye alınır: süpürme → ateşleme → yük → kalite → güverte.'],
    steps:[
      ['Limanda, kazanlar soğuk',
       'Gemi limanda; ana kazan devre dışı, baca gazı yok. Tanklar inert ama basınç 90 mmWG’ye düşmüş, takviye gerekiyor. Tek kaynak: inert gaz jeneratörü (IGG).'],
      ['IGG başlatma',
       'Deniz suyu pompası (soğutma/yıkama) ve yakıt beslemesi açık. IGG başlatılıyor: 90 saniye hava süpürmesi, ateşleme, sonra yük yükselir. Çıkış önce vent hattına.'],
      ['Süpürme ve ateşleme',
       'Yanma odası önce hava ile süpürülür (birikmiş yakıt buharı patlayabilir), sonra pilot alev ve ana brülör. Durumu KONTROL sekmesindeki IGG grubundan izleyin.'],
      ['Kaliteyi doğrula',
       'IGG çıkış valfi açıldı; gaz vent hattından atmosfere veriliyor. Yük yükseldikçe O₂ düşer (%1,5-3,5). %5’in altına inince güverteye verilebilir.'],
      ['Güverteye takviye',
       'Güverte izolasyonu açıldı, vent kapatıldı. IGG kendi blowerı ile güverte hattını besliyor; otomatik basınç kontrolü 600 mmWG set değerinde.'],
      ['Basınç yükseliyor',
       'IGG kapasitesi (6.000 m³/h) fanlardan küçüktür; takviye daha uzun sürer ama kalite kazan yüküne bağlı değildir.'],
      {q:'IGG çalışırken IG fanlarını da (baca gazı valfi kapalıyken) çalıştırırsanız ne olur?', o:[
        ['Fanlar kapalı baca hattından HAVA emer; IGG gazına hava karışır ve besleme O₂ yükselir',
         'Doğru. Kaynak yokken fanlar hava basar. IGG ile çalışırken fanlar durdurulur; simülatörde "IG fanları baca gazı valfi kapalıyken çalışıyor" uyarısı bunun içindir.'],
        ['Debi artar, takviye hızlanır, kalite değişmez',
         'Yanlış. Debi artar ama gelen gaz havadır; O₂ yükselir ve %8 kesmesi devreye girer.'],
        ['IGG trip eder',
         'Hayır, IGG kendi yanmasını sürdürür; sorun karışımın kalitesidir.'],
        ['Hiçbir şey olmaz',
         'Hayır. Besleme O₂ hızla %8’e çıkar ve güverte beslemesi otomatik kesilir.']]},
      ['Alev kesilmesi',
       'Eğitmen arızası: brülör alevi söndü. IGG otomatik trip eder, yakıt kesilir, güverte beslemesi durur. Basınç tekrar düşmeye başlar.'],
      ['Yeniden başlatma',
       'Arıza giderildi. IGG yeniden süpürme → ateşleme → çalışma sırasını izler; bu sırada güverte izolasyonu kapalı, vent açık tutulur.'],
      ['Tekrar devrede',
       'IGG çalışıyor; kalite doğrulanınca takviyeye devam edilir.'],
      ['Takviye tamamlandı',
       'Güverte izolasyonu açıldı, basınç hedefe yükseltiliyor. IGG limandaki tek kaynaktır; kalite (O₂) ve alev denetimi sürekli izlenir.']],
    doc:`<h4>İnert gaz jeneratörü (IGG)</h4>
   <table><tr><th>Özellik</th><th>Değer / Davranış</th></tr>
   <tr><td>Kapasite</td><td>6.000 m³/h (bu gemide) — fanlardan küçük, limanda takviye ve balast seferi için yeterli</td></tr>
   <tr><td>O₂ içeriği</td><td>%1,5-3,5; yanma otomatik kontrollü, kazan yükünden bağımsız</td></tr>
   <tr><td>Yakıt</td><td>Dizel (MDO); yakıt basıncı düşükse trip</td></tr>
   <tr><td>Soğutma / yıkama</td><td>Deniz suyu ceketi ve yıkama bölümü; su kaybında trip</td></tr>
   <tr><td>Başlatma sırası</td><td>Deniz suyu → yakıt → 90 s hava süpürmesi → ateşleme (30 s) → yük → vent hattında kalite → güverte</td></tr>
   <tr><td>Tripler</td><td>Alev kesilmesi · soğutma suyu kaybı · yüksek gaz sıcaklığı · düşük yakıt basıncı · elektrik kaybı</td></tr></table>
   <div class="note warn"><b>Fan + IGG:</b> IGG kendi blowerına sahiptir. IG fanları baca gazı valfi kapalıyken çalışırsa hava basar; IGG gazı seyrelir ve O₂ yükselir.</div>
   <div class="note">Ham petrol tankerlerinde IGG genellikle yedek / liman kaynağıdır; ürün ve kimyasal tankerlerde ana kaynak olabilir.</div>`},

  m4:['Kargo Operasyonları', 'İnertleme, yükleme, tahliye, COW'],

  l14:{t:'İnertleme: seyreltme mi, yer değiştirme mi?',
    hud:['İnertleme',
      'İki yöntemi karşılaştırın: dilution (karıştırma) ve displacement (yer değiştirme).'],
    steps:[
      ['Başlangıç: gaz-free tank',
       'Tank taze hava ile dolu: O₂ %20,9. Hedef: O₂ < %8 (uygulamada güvenli marj için < %5 hedeflenir).'],
      ['Sistemi devreye al',
       'Yıkayıcı, fanlar ve besleme hattı devrede. Gaz kalitesi doğrulandı.'],
      ['YÖNTEM A — Seyreltme (Dilution)',
       'Gaz tankın ÜSTÜNDEN yüksek hızla verilir, tank atmosferi ile karışır. Basit ama gaz tüketimi yüksektir: tank hacminin 3-5 katı gaz gerekir.'],
      ['Seyreltme sonucu',
       'O₂ üstel olarak azalır: hızlı başlar, sona doğru yavaşlar. Son %2’lik iyileşme en çok gazı tüketir.'],
      ['YÖNTEM B — Yer değiştirme (Displacement)',
       'Gaz tankın ALTINDAN düşük hızla (~1 m/s) verilir; yoğunluk farkı ile tabakalı bir cephe oluşur ve hava üstten dışarı itilir. Tank hacminin ~1,25 katı gaz yeterlidir.'],
      ['Karşılaştırma',
       'Yer değiştirme daha az gaz tüketir ancak tabakalaşmanın bozulmaması için düşük hız ve dikkatli kontrol ister. Karışım olursa verim seyreltme seviyesine düşer.']],
    doc:`<h4>İki yöntemin karşılaştırması</h4>
   <table><tr><th></th><th>Seyreltme (Dilution)</th><th>Yer değiştirme (Displacement)</th></tr>
   <tr><td>Giriş noktası</td><td>Tank üstü</td><td>Tank dibi / alt seviye</td></tr>
   <tr><td>Gaz hızı</td><td>Yüksek (türbülans istenir)</td><td>Düşük (~1 m/s, tabakalaşma korunur)</td></tr>
   <tr><td>Gerekli gaz</td><td>Tank hacminin <b>3-5 katı</b></td><td>Tank hacminin <b>~1,25 katı</b></td></tr>
   <tr><td>Davranış</td><td>Üstel azalma</td><td>Cephe ilerler, sonra hızlı düşüş</td></tr>
   <tr><td>Risk</td><td>Ölü bölgeler (köşelerde yüksek O₂ kalabilir)</td><td>Cephenin bozulması, karışma</td></tr></table>
   <div class="note warn"><b>Ölçüm kuralı:</b> İnertleme tamamlandı denilebilmesi için tank <b>birden fazla seviyeden</b> (üst, orta, dip) ölçülmelidir. Tek noktadan alınan ölçüm ölü bölgeleri gizleyebilir. Tüm ölçümlerde O₂ ≤ %8 olmalıdır.</div>`},

  l15:{t:'Yükleme sırasında IGS',
    hud:['Yükleme',
      'Kargo girerken yer değiştiren gaz mast riser veya buhar dönüş hattından atılır.'],
    steps:[
      ['Yükleme öncesi durum',
       'Tanklar inert (O₂ < %8) ve pozitif basınçta olmalıdır. Doğrulama yapılmadan yükleme başlamaz.'],
      ['IGS tesisi durdurulur, izolasyon kapatılır',
       'Yükleme sırasında normalde inert gaz BASILMAZ; tanktan gaz ÇIKAR. Güverte izolasyon valfi kapalı tutulur.'],
      ['Mast riser açılır',
       'Yer değiştiren gazın çıkış yolu. Yüksek hızlı vent başlığı gazı ≥30 m/s ile güverteden uzağa savurur.'],
      ['Yükleme başlar',
       'Kargo tanka girdikçe gaz hacmi küçülür, basınç yükselir ve gaz mast riserdan atılır. Basıncı izleyin: pozitif ama P/V ayarının altında kalmalı.'],
      ['Yükleme sırasında izleme',
       'Tank seviyesi, güverte basıncı ve vent çıkışı sürekli izlenir. Aşırı basınç tank yapısına zarar verir.'],
      ['Yükleme tamamlandı',
       'Vent kapatılır, tanklar pozitif basınçta kilitlenir. Seferde basınç düşerse topping-up yapılır.']],
    doc:`<h4>Yükleme sırasında dikkat edilecekler</h4>
   <ul><li>Tanklar yükleme öncesi <b>inert</b> olmalı ve bu <b>ölçümle</b> doğrulanmalıdır.</li>
   <li>Yer değiştiren gaz hidrokarbon açısından zengindir — güvertede gaz birikimi tehlikelidir. Vent çıkışı yaşam mahallinden uzak ve yüksek hızlı olmalıdır.</li>
   <li>Rüzgâr yönü dikkate alınır; gaz bulutunun güverteye çökmesi engellenir.</li>
   <li><b>Vapour return</b> (buhar dönüş) hattı kullanılıyorsa kıyı ile basınç koordinasyonu yapılır.</li>
   <li>Yükleme hızı, vent kapasitesini aşmamalıdır — aksi hâlde tank basıncı yükselir.</li></ul>
   <div class="note warn"><b>Statik elektrik:</b> Yükleme başlangıcında düşük hızda doldurma (initial slow loading) yapılır. İnert atmosfer statik riski büyük ölçüde ortadan kaldırır, ancak ölçüm/numune alma işlemleri yine de kurallara uygun yapılmalıdır.</div>`},

  l16:{t:'Tahliye sırasında IGS',
    hud:['Tahliye',
      'Kargo çıkarken oluşan boşluğu inert gaz doldurur. IGS kaybı = vakum + hava girişi riski.'],
    steps:[
      ['Tahliye öncesi hazırlık',
       'IGS tesisi devrede, gaz kalitesi doğrulanmış, tank atmosferleri inert. Fan kapasitesi tahliye debisinin ≥%125’i olmalıdır.'],
      ['Güverte izolasyon valfi açılır',
       'İnert gaz tanklara beslenmeye hazır. Mast riser KAPALI — gaz kaçmamalı, tankı doldurmalı.'],
      ['Tahliye başlar',
       'Kargo pompaları devrede. Çıkan her m³ kargonun yerini inert gaz almalıdır. Güverte basıncını izleyin.'],
      ['Basınç dengesi',
       'Basınç pozitif kalmalıdır. Düşerse tahliye hızı azaltılır veya ikinci fan devreye alınır.'],
      ['ARIZA — fan kaybı',
       'Tahliye sürerken fanlar durdu. Basınca ve tank O₂ değerlerine dikkat edin. Ne olacağını gözlemleyin.'],
      ['Sonuç: vakum ve hava girişi',
       'Basınç negatife düştü, P/V valfleri vakum tarafında açıldı ve tanka HAVA girdi. Tank atmosferi artık inert değil — yanıcı bölgeye girme riski.'],
      ['Doğru müdahale',
       'Tahliye DERHAL durdurulur, fan sorunu giderilir, tank atmosferi yeniden inertlenir ve ölçümle doğrulanmadan tahliyeye devam edilmez.']],
    doc:`<h4>Tahliyede kritik denge</h4>
   <p>Kargo pompaları tanktan sıvı çeker; yerini gaz almazsa <b>vakum</b> oluşur. Vakum iki tehlike yaratır:</p>
   <ol><li><b>Yapısal:</b> Tank içeri doğru çöker.</li>
   <li><b>Atmosfer:</b> Vakum rölyefi açılır ve tanka hava girer → O₂ yükselir → yanıcı karışım oluşabilir. Bu genellikle daha ciddi tehlikedir.</li></ol>
   <div class="note dgr"><b>Kural:</b> IGS arızalanırsa <b>kargo tahliyesi derhal durdurulur</b>. Sistem düzeltilene ve tank atmosferi doğrulanana kadar tahliyeye devam edilmez. Bu, ISGOTT ve SOLAS gereğidir.</div>
   <h4>Fan kapasitesi neden %125?</h4>
   <p>Maksimum tahliye debisi 6.000 m³/h ise IGS en az 7.500 m³/h sağlamalıdır. Bu marj, kaçaklar, ölçüm belirsizliği ve pompa debisi dalgalanmaları içindir.</p>`},

  l17:{t:'Topping-up (basınç takviyesi)',
    hud:['Topping-up',
      'Seferde tank basıncı düşer; periyodik takviye ile pozitif basınç korunur.'],
    steps:[
      ['Yüklü sefer — basınç düşüyor',
       'Sıcaklık değişimi ve küçük kaçaklar nedeniyle tank basıncı zamanla düşer. 100 mmWG altına inmesine izin verilmemelidir.'],
      ['Tesisi devreye al',
       'Kısa süreli çalıştırma: yıkayıcı, fan, kalite doğrulaması.'],
      ['Kaliteyi doğrula',
       'O₂ ≤ %5 olana kadar gaz atmosfere verilir.'],
      ['Takviye yap',
       'Güverte izolasyonu ve tank branşmanları açılır, basınç hedef değere yükseltilir.'],
      ['Hedef basınca ulaş',
       'Basınç güvenli aralığa (tipik 700-1200 mmWG) çıkarılır; P/V ayarına yaklaşılmaz.'],
      ['Sistemi kapat',
       'Branşmanlar ve güverte izolasyonu kapatılır, basınç kilitlenir, tesis süpürülüp durdurulur.']],
    doc:`<h4>Neden topping-up gerekir?</h4>
   <ul><li>Gündüz-gece sıcaklık farkı gaz hacmini değiştirir.</li>
   <li>Küçük kaçaklar (conta, valf, ullaj portu) kaçınılmazdır.</li>
   <li>Kargo buharlaşması ve emilimi basıncı etkiler.</li></ul>
   <p>Basınç <b>100 mmWG</b>’in altına düşerse hava girişi riski doğar. Bu nedenle güverte basıncı seferde düzenli kaydedilir ve gerektiğinde takviye yapılır.</p>
   <div class="note"><b>Ölçüm:</b> Takviye sonrası tank atmosferi O₂ değerleri de kontrol edilir — takviye gazının kalitesi kötüyse tank O₂’si yükselebilir.</div>`},

  l17b:{t:'Termal nefes alma: gündüz / gece basınç döngüsü',
    hud:['Termal Nefes Alma',
      'Sabit hacimde sıcaklık değişimi basıncı değiştirir: ≈ 34 mmWG / °C. Gündüz yükselir, gece düşer. 4× hız önerilir.'],
    steps:[
      ['Yüklü sefer, sabah 09:00',
       'Tanklar dolu ve inert; branşman valfleri açık, güverte izolasyonu kapalı, tesis durmuş. 6P tankı bakım için izole edildi (valfi kapalı). Basınç 350 mmWG. Güverte güneşte ısınmaya başlıyor.'],
      ['Öğleden sonra: basınç yükseliyor',
       'Güverte plakası ısınır, gaz boşluğu sıcaklığı artar. Sabit hacimde her 1°C ≈ 34 mmWG basınç artışı. Trend grafiğinde basınç eğrisini izleyin; saat 14:00 civarında tepe yapar.'],
      ['6P izole tank',
       '6P’nin branşman valfi kapalı: ana hat ile dengelenmiyor, KENDİ basıncını taşıyor. Sağdaki tank planında 6P’ye tıklayın: basıncı ana hattınkinden farklıdır. İzole tankı yalnızca kendi P/V valfi korur; P/V breaker ana hattadır ve izole tankı korumaz.'],
      ['Gece: basınç düşüyor',
       'Güneş battı, gaz boşluğu soğuyor ve basınç düşüyor. 100 mmWG altına inmesine izin verilmez. Oynatma hızını 4× yapın ve bekleyin.'],
      {q:'Gece basınç 80 mmWG’ye düştü. Doğru müdahale nedir?', o:[
        ['Tesisi kısa süreli devreye alıp kaliteyi doğruladıktan sonra topping-up ile basıncı 700-1000 mmWG bandına yükseltmek',
         'Doğru. Takviye gazının kalitesi (O₂ ≤ %5) doğrulanmadan güverteye verilmez; hedef bant, gündüz ısınmasına karşı P/V ayarına (1400) marj bırakır.'],
        ['Mast riseri açıp basıncı sıfırlamak',
         'Yanlış. Basınç zaten düşük; vent açmak hava girişi riskini artırır.'],
        ['Sabahı beklemek, güneş basıncı geri getirir',
         'Yanlış. Gece boyunca vakum ve hava girişi riski sürer; kural pozitif basıncın DAİMA korunmasıdır.'],
        ['Tank branşman valflerini kapatmak',
         'Yanlış. Bu basıncı yükseltmez; tankları ayırır ve her tank kendi başına düşmeye devam eder.']]},
      ['Topping-up',
       'Tesis devreye alındı, kalite doğrulandı, güverte izolasyonu açıldı. Otomatik basınç kontrolü 900 mmWG hedefinde; gündüz ısınmasıyla 1400’e ulaşmayacak marj bırakılıyor.'],
      ['Hedef basınç',
       'Basınç 700 mmWG üstüne çıkıyor. 6P için ayrı işlem: valfi kısa süre açılır, ana hatla dengelenir ve tekrar kapatılır.'],
      ['Kapatma',
       'Güverte izolasyonu kapatıldı, fan durduruldu, 6P dengelendi. Sabah ısınmasında basınç P/V ayarının altında kalacak. Seferde basınç her vardiyada kaydedilir.']],
    doc:`<h4>Termal nefes alma</h4>
   <p>Kapalı bir gaz hacminde basınç mutlak sıcaklıkla orantılıdır: <code>ΔP ≈ P<sub>mutlak</sub> · ΔT / T ≈ 10330 / 300 ≈ 34 mmWG / °C</code>. Güverte plakası tropik güneşte 50-60°C’ye çıkabilir; gaz boşluğu 10-15°C ısınır.</p>
   <table><tr><th>Gaz boşluğu ΔT</th><th>Basınç değişimi</th><th>Sonuç</th></tr>
   <tr><td>+5°C</td><td>+170 mmWG</td><td>Normal, marj yeterli</td></tr>
   <tr><td>+10°C</td><td>+340 mmWG</td><td>1100 mmWG’den başlayan tank P/V ayarına (1400) ulaşır — gaz + HC güverteye</td></tr>
   <tr><td>−10°C</td><td>−340 mmWG</td><td>400 mmWG’den başlayan tank 100 mmWG altına düşer — TOPPING-UP</td></tr></table>
   <div class="note"><b>Hedef bant:</b> Seferde basınç tipik 700-1000 mmWG tutulur: gece düşüşüne karşı yeterli, gündüz artışına karşı P/V ayarının altında.</div>
   <div class="note warn"><b>İzole tank:</b> Branşman valfi kapalı tank ana hattan bağımsız nefes alır. Basıncı yalnızca kendi P/V valfi sınırlar; P/V breaker ana hattı korur, izole tankı DEĞİL. İzole tankın basıncı ayrıca izlenir ve kaydedilir.</div>`},

  l18:{t:'Ham petrol ile yıkama (COW) ve IGS',
    hud:['COW',
      'COW yalnızca tank atmosferi O₂ < %8 iken yapılabilir. Ölçüm zorunludur.'],
    doc:`<h4>COW nedir?</h4>
   <p>Ham petrol ile yıkama, tankı su yerine kargonun kendisi ile yıkayarak tortu birikimini azaltır. Daha az slop, daha iyi kargo çıkışı ve daha az kirlilik sağlar. Ancak yıkama sırasında yoğun <b>hidrokarbon buharı ve statik elektrik yükü</b> oluşur.</p>
   <h4>IGS ile ilişkisi — mutlak şart</h4>
   <div class="note dgr"><b>Kural:</b> COW yapılan her tankta atmosfer O₂ içeriği <b>%8’in altında</b> olmalıdır. Bu, yıkamaya BAŞLAMADAN önce ve yıkama SIRASINDA ölçümle doğrulanır. IGS çalışmıyorsa COW yapılamaz.</div>
   <h4>COW öncesi kontrol listesi</h4>
   <ul><li>Tank atmosferi O₂ ≤ %8 — <b>her tank için ayrı ölçüm</b>, birden fazla seviyeden.</li>
   <li>Sabit ve portatif O₂ analizörleri kalibre ve çapraz doğrulanmış.</li>
   <li>Güverte basıncı pozitif ve stabil.</li>
   <li>Yıkama makineleri, hatları ve valfleri sızdırmazlık testinden geçmiş.</li>
   <li>COW kılavuzunda (COW Manual) belirtilen sıra ve süreye uyulacak.</li>
   <li>Güverte devriyesi görevli, gaz ölçümleri periyodik.</li></ul>
   <h4>Statik elektrik</h4>
   <p>Yıkama jeti ve düşen sıvı damlacıkları elektrostatik yük üretir. İnert atmosfer bu yükün tutuşma yaratmasını önler. Ancak <b>su</b> ile yıkamada (COW değil) yük daha yüksektir ve ek önlemler gerekir.</p>
   <div class="note warn"><b>Ölçüm zamanlaması:</b> O₂ ölçümü yıkama başlamadan hemen önce ve yıkama sırasında periyodik olarak tekrarlanır. IGS beslemesi kesilirse yıkama derhal durdurulur.</div>`},

  m5:['Süpürme ve Gazdan Arındırma', 'Tank girişine hazırlık'],

  l19:{t:'Süpürme (Purging)',
    hud:['Süpürme',
      'Gazdan arındırmadan ÖNCE hidrokarbonu %2’nin altına indirin — yanıcı bölgeden geçmemek için.'],
    steps:[
      ['Başlangıç: boşaltılmış inert tank',
       'Tank boşaltıldı. Atmosfer inert (O₂ %4) ama hidrokarbon buharı zengin (%9). Bu tanka doğrudan hava verilirse yanıcı bölgeden geçilir.'],
      ['Neden doğrudan havalandırma yasak?',
       'Yanıcılık diyagramında HC %9 → hava seyrelmesi doğrudan yanıcı bölgeden geçer. Önce HC azaltılmalıdır.'],
      ['IGS ile süpürmeye başla',
       'İnert gaz tanka verilir; hidrokarbon buharı mast riserdan dışarı itilir. O₂ düşük kalır, HC azalır.'],
      ['Süpürme sürüyor',
       'Trend grafiğinde HC eğrisinin düştüğünü izleyin. Hedef: HC < %2 hac. (yaklaşık %20 LEL’nin çok altı).'],
      ['Süpürme tamamlandı',
       'HC < %2. Tank artık emniyetle gazdan arındırılabilir; seyrelme yolu yanıcı bölgenin dışından geçecektir.']],
    doc:`<h4>Süpürmenin amacı</h4>
   <p>Süpürme, tanktaki <b>hidrokarbon buharını inert gaz ile yer değiştirerek</b> azaltır. Amaç, sonraki havalandırma sırasında karışımın yanıcı bölgeye girmemesini sağlamaktır.</p>
   <h4>Kritik sıralama</h4>
   <table><tr><th>Adım</th><th>Ortam</th><th>Hedef</th></tr>
   <tr><td>1. Tahliye sonrası</td><td>İnert + zengin HC</td><td>—</td></tr>
   <tr><td>2. <b>Süpürme</b> (IG ile)</td><td>İnert, HC azalıyor</td><td>HC &lt; <b>%2 hac.</b></td></tr>
   <tr><td>3. <b>Gazdan arındırma</b> (hava ile)</td><td>Hava, O₂ artıyor</td><td>O₂ %21, HC &lt; %1 LEL</td></tr></table>
   <div class="note dgr"><b>Sıralamayı bozmayın:</b> Süpürme atlanırsa havalandırma sırasında tank atmosferi yanıcı bölgeden geçer. Bu, tanker kazalarının klasik nedenlerinden biridir.</div>
   <h4>Uygulama notları</h4>
   <ul><li>Süpürme genellikle mast riser veya vent hattı açık, tank branşmanı açık olarak yapılır.</li>
   <li>Gaz giriş noktası ve hızı, tank içinde ölü bölge kalmayacak şekilde seçilir.</li>
   <li>Ölçümler birden fazla seviyeden alınır; dipteki ağır buharlar en son temizlenir.</li></ul>`},

  l20:{t:'Gazdan arındırma ve tank girişi',
    hud:['Gas Freeing',
      'Taze hava ile O₂ %21’e çıkarılır. Girişten önce kapalı mahal prosedürü zorunludur.'],
    steps:[
      ['Süpürülmüş tank',
       'Tank inert ve HC < %2. Şimdi taze hava verilecek.'],
      ['IGS izole edilir',
       'Baca gazı kesilir, güverte izolasyon valfi kapatılır. Fan taze hava moduna alınır (veya portatif fanlar kullanılır).'],
      ['Taze hava modu',
       'Fanlar temiz hava basar. Gaz giriş kaynağı artık atmosferdir.'],
      ['Havalandırma sürüyor',
       'O₂ %21’e doğru yükselir, kalan HC dışarı atılır. Trend grafiğinde O₂ eğrisini izleyin.'],
      ['Ölçüm ve doğrulama',
       'Tank birden fazla seviyeden ölçülür: O₂ %20,9 · HC < %1 LEL · toksik gaz (H₂S, benzen) sınır altında.'],
      ['Kapalı mahal giriş izni',
       'Ölçümler uygun olsa bile giriş, kapalı mahal giriş izni (Entry Permit), sürekli havalandırma, gözcü ve kurtarma teçhizatı olmadan yapılamaz.']],
    doc:`<h4>Gazdan arındırma kriterleri</h4>
   <table><tr><th>Parametre</th><th>Giriş için gereken</th></tr>
   <tr><td>Oksijen</td><td><b>%20,9</b> (hacimce, tüm seviyelerde)</td></tr>
   <tr><td>Hidrokarbon</td><td><b>&lt; %1 LEL</b></td></tr>
   <tr><td>Hidrojen sülfür (H₂S)</td><td>&lt; 5 ppm (kuruluşa göre değişir)</td></tr>
   <tr><td>Benzen</td><td>Maruziyet sınırının altında</td></tr>
   <tr><td>Karbon monoksit</td><td>&lt; 30 ppm</td></tr></table>
   <div class="note dgr"><b>İnert gaz solunamaz.</b> O₂ %8 olan bir atmosferde bilinç kaybı saniyeler içinde olur ve ölüm dakikalar içinde gerçekleşir. Tanker kazalarındaki ölümlerin önemli kısmı yangın değil, <b>boğulma</b> (asphyxiation) nedenlidir.</div>
   <h4>Kapalı mahal girişinin şartları</h4>
   <ul><li>Yazılı <b>giriş izni</b> (Entry Permit) — kaptan/sorumlu zabit onaylı</li>
   <li>Tank izole edilmiş, valfler kilitli/etiketli, IGS branşmanı kapalı ve emniyete alınmış</li>
   <li><b>Sürekli mekanik havalandırma</b> giriş süresince devam eder</li>
   <li>Girişten önce ve giriş boyunca <b>periyodik atmosfer ölçümü</b></li>
   <li>Girişte <b>gözcü</b> (standby man) ve haberleşme</li>
   <li>Kurtarma teçhizatı, SCBA, emniyet kemeri ve halat hazır</li></ul>
   <div class="note warn"><b>Tekrar inertleme:</b> Bakım bittikten sonra tank yeniden kargo alacaksa, yükleme öncesi tekrar inertlenmeli ve O₂ &lt; %8 doğrulanmalıdır.</div>`},

  l20b:{t:'Kapalı mahal giriş izni ve gaz-free sertifikası',
    hud:['Giriş İzni',
      'Ölçümler sınıra yakın. İzin formunu KONTROL → Kapalı Mahal Girişi bölümünden açın; kırmızı maddeleri giderin, listeyi doldurun, izni verin.'],
    steps:[
      ['Gazdan arındırılmış 1P',
       '1P tankı süpürüldü ve havalandırıldı. Ölçümler sınıra yakın: O₂ %20,9 · HC %0,8 LEL · H₂S 8 ppm (ekşi kargo kalıntısı). Giriş için izin formu doldurulacak.'],
      ['İzin formunu açın',
       'KONTROL sekmesi → "Kapalı Mahal Girişi" → tank 1P → "İzin formu". Kırmızı maddeleri inceleyin: H₂S sınırın üstünde ve sürekli havalandırma yok.'],
      ['Portatif havalandırma',
       'İzin formundaki "Portatif fanı ÇALIŞTIR" ile sürekli havalandırmayı başlatın. H₂S 5 ppm altına inene kadar bekleyin (4× hız önerilir).'],
      ['Kontrol listesi',
       'Formdaki sorumlu zabit maddelerini işaretleyin: kör tapa, ölçüm seviyeleri, haberleşme, gözcü, kurtarma teçhizatı, aydınlatma, onay. Tüm maddeler yeşil olunca "İZNİ VER" aktif olur.'],
      ['Giriş',
       'İzin verildi; gaz-free sertifikası formda görünür ve tank planında 1P kesikli çerçeveyle işaretlenir. Giriş süresince ölçüm ve havalandırma sürer; izin 8 saat geçerlidir.'],
      ['Yanlış hareket: valf açılmak istendi',
       'Bir personel yanlışlıkla 1P branşman valfini açmayı deniyor. KONTROL sekmesinden 1P düğmesine basın: kilit engeller ve olayı kaydeder. Baypas edilirse izin iptal olur ve alarm çalar.'],
      ['İzin iptal koşulları',
       'Atmosfer bozulursa (O₂ düşer, HC veya H₂S yükselir), valf açılırsa ya da süre dolarsa izin OTOMATİK geçersiz olur ve alarm çalar: tanktaki personel derhal çıkarılır.'],
      ['Çalışma tamamlandı',
       'İzin kapatılır, personel sayımı yapılır, tank yeniden kargo alacaksa yükleme öncesi inertlenir.']],
    doc:`<h4>Kapalı mahal giriş kriterleri</h4>
   <table><tr><th>Parametre</th><th>Sınır</th><th>Not</th></tr>
   <tr><td>Oksijen</td><td><b>%20,9</b> (≥ %20,8)</td><td>Tüm seviyelerde: üst / orta / dip</td></tr>
   <tr><td>Hidrokarbon</td><td><b>&lt; %1 LEL</b></td><td>Ham petrol buharı LEL ≈ %1 hac. → %1 LEL ≈ 100 ppm</td></tr>
   <tr><td>H₂S</td><td><b>&lt; 5 ppm</b> (TLV-TWA)</td><td>Ekşi kargo kalıntısı, slop, çamur</td></tr>
   <tr><td>Benzen</td><td>&lt; 1 ppm</td><td>Uçucu ham petrolde</td></tr>
   <tr><td>CO</td><td>&lt; 30 ppm</td><td>Yanma kalıntısı</td></tr></table>
   <h4>İzin (permit) şartları</h4>
   <ul><li>Tank <b>izole</b>: branşman valfi kapalı, kilitli/etiketli, <b>kör tapa</b> takılı</li>
   <li><b>Sürekli mekanik havalandırma</b> ve giriş boyunca periyodik ölçüm</li>
   <li>Gözcü, haberleşme, kurtarma teçhizatı (SCBA/EEBD, kemer, halat)</li>
   <li>Sorumlu zabit ve kaptan onayı; süre sınırlı (tipik 8 saat)</li></ul>
   <div class="note dgr"><b>H₂S:</b> 10 ppm güverte alarmı · 100 ppm koku alma duyusu felç olur (koku güvenilir uyarı DEĞİLDİR) · 500+ ppm dakikalar içinde bilinç kaybı. Havadan ağırdır; tank dibinde ve alçak yerlerde birikir.</div>`},

  m6:['Alarm, Arıza ve Emniyet', 'Sorun giderme senaryoları'],

  l21:{t:'Alarm ve otomatik kesme listesi',
    hud:['Alarm Listesi',
      'FSS Code Bölüm 15 kapsamındaki zorunlu alarm ve kesmeler.'],
    doc:`<h4>Zorunlu alarmlar (sesli + görsel)</h4>
   <table><tr><th>#</th><th>Alarm</th><th>Tipik set değeri</th></tr>
   <tr><td>1</td><td>Yüksek O₂ içeriği</td><td><b>&gt; %8 hac.</b></td></tr>
   <tr><td>2</td><td>Güverte hattı düşük basınç</td><td><b>&lt; 100 mmWG</b></td></tr>
   <tr><td>3</td><td>Güverte hattı yüksek basınç</td><td>Gemiye göre (tipik ~2000 mmWG)</td></tr>
   <tr><td>4</td><td>Yıkayıcı düşük su akışı/basıncı</td><td>Üretici değeri</td></tr>
   <tr><td>5</td><td>Yüksek inert gaz sıcaklığı</td><td><b>&gt; 65°C</b></td></tr>
   <tr><td>6</td><td>İnert gaz fanı arızası</td><td>Fan durması</td></tr>
   <tr><td>7</td><td>Güverte su kilidi düşük seviye</td><td>Üretici değeri</td></tr>
   <tr><td>8</td><td>Otomatik kontrol sistemi güç kaybı</td><td>—</td></tr>
   <tr><td>9</td><td>O₂ analizörü güç/akış kaybı</td><td>—</td></tr></table>
   <h4>Otomatik kesmeler (shutdown)</h4>
   <div class="note dgr">Aşağıdaki durumlarda sistem <b>kendiliğinden</b> fanları durdurur ve/veya güverte beslemesini keser:
   <ul style="margin:8px 0 0 0"><li>Yıkayıcı su beslemesi kaybı</li>
   <li>Yüksek gaz sıcaklığı</li>
   <li>İnert gaz fanı arızası</li>
   <li>Güverte su kilidi seviye kaybı</li>
   <li><b>O₂ &gt; %8</b> — güverteye gaz beslemesi otomatik kesilir</li></ul></div>
   <h4>Alarm sonrası genel yaklaşım</h4>
   <ol><li>Alarmı susturun ama <b>kabul etmeden önce anlayın</b> — hangi parametre, hangi yön?</li>
   <li>Devam eden kargo operasyonunun emniyetini değerlendirin; gerekiyorsa <b>durdurun</b>.</li>
   <li>Tank basınçlarını ve O₂ değerlerini bağımsız olarak (portatif cihazla) doğrulayın.</li>
   <li>Kök nedeni giderin; alarmın kendiliğinden geçmesini beklemeyin.</li>
   <li>Olayı kaydedin, kaptanı ve makine dairesini bilgilendirin.</li></ol>`},

  l22:{t:'Arıza 1 — Besleme O₂ yüksek',
    hud:['Yüksek O₂',
      'Analizör %9,4 O₂ gösteriyor. Nedeni bulun ve doğru müdahaleyi seçin.'],
    steps:[
      ['Senaryo',
       'Tahliye sürerken besleme hattı O₂ değeri kademeli olarak yükseldi ve %9,4’e ulaştı. Yüksek O₂ alarmı çaldı, güverte izolasyon valfi otomatik kapandı.'],
      ['Teşhis',
       'Enstrüman panelini inceleyin: yıkayıcı su akışı normal, sıcaklık normal, fanlar çalışıyor. Kazan yükü çok düşük.'],
      {q:'En olası kök neden nedir?', o:[
        ['Kazan yükü düşük — fazla hava nedeniyle baca gazında O₂ yüksek',
         'Doğru. Kazan düşük yükte çalışırken yanma için fazla hava verilir; baca gazı O₂’si %8-10’a çıkabilir. Bu, yüksek O₂ alarmının en yaygın nedenidir.'],
        ['Yıkayıcıda su kaçağı gaza oksijen katıyor',
         'Hayır. Yıkayıcı suyu gazın O₂ içeriğini anlamlı ölçüde değiştirmez. Su kaybı sıcaklık ve SO₂ sorunu yaratır, O₂ sorunu değil.'],
        ['Güverte su kilidi seviyesi düşük',
         'Hayır. Su kilidi geri akış bariyeridir; besleme O₂ içeriğini etkilemez. Ancak ayrı ve çok ciddi bir emniyet konusudur.'],
        ['Tank branşman valfleri fazla açık',
         'Hayır. Branşman valfleri debiyi ve basıncı etkiler, gazın O₂ içeriğini değil.']]},
      {q:'İlk yapılacak müdahale nedir?', o:[
        ['Kargo tahliyesini durdur, kazan yükünü artır, kalite düzelene kadar gazı atmosfere ver',
         'Doğru. IGS uygun kalitede gaz veremiyorsa kargo operasyonu durdurulur. Kazan yükü artırılır (buhar dump/kondenser), gaz vent hattından atmosfere verilerek O₂ düşene kadar beklenir.'],
        ['Alarmı kabul et ve tahliyeye devam et, O₂ nasılsa düşer',
         'Kesinlikle hayır. Uygun olmayan gaz tanka basılırsa tank atmosferi bozulur. Kural: IGS yetersizse kargo operasyonu durdurulur.'],
        ['Güverte izolasyon valfini elle aç ve devam et',
         'Tehlikeli. Otomatik kesmeyi geçersiz kılmak (override) emniyet bariyerini devre dışı bırakmaktır ve kesinlikle yasaktır.'],
        ['O₂ analizörünü kapat, portatif cihazla devam et',
         'Hayır. Sabit analizör kayıt zorunluluğunun parçasıdır. Analizör okuması şüpheliyse çapraz doğrulama yapılır, ama sistem kapatılmaz.']]},
      ['Müdahale uygulanıyor',
       'Tahliye durduruldu, kazan yükü artırıldı, gaz atmosfere veriliyor. O₂ değerinin düşmesini izleyin.'],
      ['Normale dönüş',
       'O₂ ≤ %5. Güverte izolasyonu tekrar açılır ve tahliyeye devam edilebilir. Olay kayıt altına alınır.']],
    doc:`<h4>Yüksek O₂ nedenleri</h4>
   <ul><li><b>Düşük kazan yükü</b> (en yaygın) — fazla hava</li>
   <li>Kötü ayarlanmış brülör / hava-yakıt oranı</li>
   <li>Uptake veya yıkayıcı gövdesinde hava sızıntısı (negatif basınç bölgelerinde)</li>
   <li>Fan salmastrasından hava emişi</li>
   <li>Analizör kalibrasyon hatası (yanlış yüksek okuma)</li></ul>`},

  l23:{t:'Arıza 2 — Yıkayıcı su kaybı',
    hud:['Yıkayıcı Su Kaybı',
      'Yıkayıcıya su gelmiyor. Gaz sıcaklığı hızla yükseliyor.'],
    steps:[
      ['Senaryo',
       'Yıkayıcı su besleme pompası arızalandı. Su akışı %18’e düştü, gaz sıcaklığı yükseliyor.'],
      ['Sistem tepkisi',
       'Sıcaklık 65°C sınırını aşıyor. Otomatik kesme devreye giriyor: fanlar duruyor, güverte izolasyonu kapanıyor.'],
      {q:'Su kaybı neden bu kadar kritik?', o:[
        ['Gaz soğutulamaz ve yıkanamaz; sıcak asidik gaz hattı ve tank kaplamasını tahrip eder',
         'Doğru. Yıkayıcının üç görevi de (soğutma, SO₂ giderme, kurum tutma) suya bağlıdır. Su yoksa 300°C asidik gaz doğrudan güverte hattına gider.'],
        ['Fanlar suyla soğutulur, su olmazsa yanar',
         'Hayır. Fanlar suyla soğutulmaz. Kritik olan gazın soğutulması ve temizlenmesidir.'],
        ['Su kilidi seviyesi düşer',
         'Hayır. Su kilidi ayrı bir su devresidir. Bu iki sistemi karıştırmayın.'],
        ['İnert gazın O₂ içeriği yükselir',
         'Hayır. Yıkayıcı O₂ içeriğini anlamlı biçimde değiştirmez.']]},
      {q:'Doğru müdahale sırası nedir?', o:[
        ['Kargo operasyonunu durdur → yedek pompaya geç / hattı kontrol et → sistem soğuduktan sonra yeniden devreye al',
         'Doğru. Önce operasyon emniyete alınır. Deniz suyu filtresi, valf konumları ve yedek pompa kontrol edilir. Sistem soğumadan yeniden çalıştırılmaz.'],
        ['Kesmeyi baypas edip fanları tekrar çalıştır',
         'Kesinlikle hayır. Otomatik kesmenin baypas edilmesi ekipman hasarına ve tehlikeli duruma yol açar.'],
        ['Yıkayıcıyı tatlı su ile besle',
         'Uygun değil. Tatlı su hem sınırlıdır hem de SO₂ giderme için kimyasal olarak deniz suyu kadar etkili değildir. Acil durumda geçici çözüm olabilir ama kök neden giderilmelidir.'],
        ['Kazan yükünü düşürerek gaz sıcaklığını azalt',
         'Yetersiz. Sıcaklığı bir miktar düşürebilir ancak yıkama ve SO₂ giderme yine olmaz. Kök neden su devresidir.']]},
      ['Müdahale',
       'Yedek pompa devreye alındı, su akışı normale döndü, sistem soğuyor.'],
      ['Yeniden devreye alma',
       'Sıcaklık normale döndü. Sistem, tam çalıştırma prosedürü ile yeniden devreye alınır.']]},

  l24:{t:'Arıza 3 — Güverte su kilidi seviye kaybı',
    hud:['Su Kilidi Kaybı',
      'En tehlikeli arıza: hidrokarbon gazının makine dairesine geri akma riski.'],
    steps:[
      ['Senaryo',
       'Su kilidi besleme hattı tıkandı. Seviye %22’ye düştü ve alarm verdi. Tanklarda basınç 850 mmWG.'],
      ['Tehlike neden bu kadar büyük?',
       'Su kilidi, tanklardaki hidrokarbon gazının makine dairesine geçmesini önleyen bariyerdir. Seviye kaybolursa bu bariyer ortadan kalkar.'],
      {q:'Su kilidi bariyeri kaybolursa en ciddi sonuç nedir?', o:[
        ['Hidrokarbon gazı makine dairesine geçebilir ve tutuşma kaynağı ile buluşabilir',
         'Doğru. Makine dairesinde sıcak yüzeyler, elektrik ekipmanı ve kıvılcım kaynakları vardır. Hidrokarbon gazının bu mahalle geçmesi patlama riskidir. Bu nedenle SOLAS iki bağımsız bariyer ister.'],
        ['İnert gaz kalitesi bozulur',
         'Hayır. Su kilidi gaz kalitesini etkilemez; geri akış bariyeridir.'],
        ['Tank basıncı düşer',
         'Dolaylı olabilir ama esas tehlike bu değildir.'],
        ['Yıkayıcı verimi düşer',
         'Hayır. Bunlar ayrı su devreleridir.']]},
      {q:'Doğru müdahale nedir?', o:[
        ['Güverte izolasyon valfini kapat, IGS’i durdur, su beslemesini onar, seviyeyi doğrula, sonra yeniden devreye al',
         'Doğru. Önce bariyerin arkasındaki hattı izole edin. Geri tepme valfi ikinci bariyer olarak kalır ama tek bariyerle çalışmaya devam edilmez.'],
        ['Geri tepme valfi zaten var, çalışmaya devam et',
         'Hayır. İki bağımsız bariyer kural gereğidir. Tek bariyere güvenerek çalışmak kabul edilemez.'],
        ['Su kilidini tamamen boşalt, gaz akışını rahatlat',
         'Kesinlikle hayır. Bu, bariyeri kasıtlı olarak kaldırmak demektir.'],
        ['Tank basıncını düşürerek geri akışı engelle',
         'Yanlış yaklaşım. Tank basıncını düşürmek hava girişi riski yaratır ve asıl sorunu çözmez.']]},
      ['Müdahale uygulanıyor',
       'Güverte izolasyonu kapatıldı, IGS durduruldu, su hattı temizlendi ve seviye normale döndü.'],
      ['Doğrulama',
       'Seviye normal, alarm temizlendi. Sistem tam prosedürle yeniden devreye alınabilir. Olay kaydedilir ve seviye alarmı test edilir.']],
    doc:`<div class="note dgr"><b>Gerçek kazalardan:</b> Su kilidi arızası kaynaklı geri akış, birden fazla tanker kazasında makine dairesi patlamasına yol açmıştır. Su kilidi seviye alarmı, IGS’in en kritik alarmıdır ve <b>asla baypas edilmez</b>.</div>`},

  l29:{t:'IG kalitesi ve kargo kirlenmesi',
    hud:['IG Kalitesi',
      'Kötü inert gaz kalitesi yalnızca tank atmosferini tehlikeye atmaz, kargoyu da bozabilir.'],
    doc:`<h4>Kalite nerede bozulur?</h4>
   <ul><li><b>Yıkayıcı:</b> aşınmış veya tıkanmış püskürtme memeleri yıkama verimini düşürür; kurum ve asidik gazlar geçer.</li>
   <li><b>Demister:</b> tıkalı demister su ve kurum geçirir; su güverte ana hattında yoğuşur ve tanklara akar.</li>
   <li><b>Güverte su kilidi:</b> kötü demister veya ejektör düzeni su sürüklenmesine yol açar.</li>
   <li><b>Kazan yanması:</b> kötü yanma kurum üretir, hem O₂ hem CO içeriğini yükseltir.</li>
   <li><b>Drenler:</b> tıkalı dren muslukları güverte ana hattında su ve yoğuşma suyu bırakır.</li></ul>
   <h4>Bedeli nedir?</h4>
   <table><tr><th>Etki</th><th>Nasıl oluşur?</th></tr>
   <tr><td>Kargonun şartname dışına çıkması</td><td>Kurum ve su gazla birlikte tanka girer; en hassas olanlar temiz ürünlerdir.</td></tr>
   <tr><td>Asit korozyonu</td><td>SO₂ + su = güverte ana hattında, tankta ve kaplama üzerinde sülfüröz ve sülfürik asit.</td></tr>
   <tr><td>Buhar kirlenmesi</td><td>Düşük ve yüksek parlama noktalı kargolar ortak vent / IG hattını paylaşırsa hafif buharlar yer değiştirir, yüksek parlama noktalı kargo tarafından emilir ve kargonun parlama noktası tutmaz.</td></tr>
   <tr><td>Yoğuşma suyu kirlenmesi</td><td>Soğuk havada güverte ana hattı kondenser gibi çalışır; yoğuşma suyu tanklara geri akar.</td></tr></table>
   <div class="note"><b>Pratik önlemler:</b> yıkayıcıyı ve demisteri temiz tutun, güverte ana hattı drenlerini düzenli boşaltın, kazan yanmasını iyi durumda tutun ve farklı kargolar taşınıyorsa vent hattı düzenini (ayırmayı) yüklemeden önce planlayın.</div>
   <div class="note warn"><b>Not:</b> yıkayıcı SO₂'nin en az %90'ını giderir ama oksijen içeriğini değiştirmez; o yalnızca kazandaki yanmaya bağlıdır.</div>`},

  l25:{t:'Tehlikeler ve alınan dersler',
    hud:['Tehlikeler',
      'IGS ile ilgili başlıca tehlikeler ve kazalardan çıkarılan dersler.'],
    doc:`<h4>Başlıca tehlikeler</h4>
   <table><tr><th>Tehlike</th><th>Mekanizma</th><th>Önlem</th></tr>
   <tr><td><b>Boğulma</b> (asphyxiation)</td><td>İnert atmosfer solunamaz; O₂ %8’de bilinç kaybı saniyeler içinde</td><td>Kapalı mahal giriş prosedürü, ölçüm, gözcü, SCBA</td></tr>
   <tr><td><b>Makine dairesine geri akış</b></td><td>Su kilidi/geri tepme valfi arızası</td><td>İki bağımsız bariyer, seviye alarmı, düzenli test</td></tr>
   <tr><td><b>Tank aşırı basınç</b></td><td>Vent kapalıyken gaz basmak; hızlı yükleme</td><td>Mast riser açık, P/V valfleri ve P/V breaker bakımlı</td></tr>
   <tr><td><b>Tank vakumu / çökme</b></td><td>Tahliyede IGS kaybı</td><td>Fan kapasitesi %125, tahliyeyi derhal durdurma</td></tr>
   <tr><td><b>Hava girişi</b></td><td>Vakum rölyefi açılınca tanka hava girer</td><td>Pozitif basıncı korumak, topping-up</td></tr>
   <tr><td><b>Korozyon</b></td><td>SO₂ + su = asit; deck main ve yıkayıcıda</td><td>Yıkayıcı verimi, drenaj, durdurmada taze hava süpürme</td></tr>
   <tr><td><b>Pirofor tutuşma</b></td><td>Demir sülfür, gazdan arındırmada hava ile temas edince kızarır</td><td>Kontrollü havalandırma, ıslak tutma</td></tr>
   <tr><td><b>Statik elektrik</b></td><td>Yıkama, ölçüm, numune alma</td><td>İnert atmosfer, topraklama, bekleme süreleri</td></tr></table>
   <h4>Kazalardan çıkarılan tekrar eden dersler</h4>
   <ol><li><b>Ölçüm yapılmadan varsayımda bulunmak.</b> "Tank inertti" varsayımı, ölçümle doğrulanmadıysa geçersizdir.</li>
   <li><b>Alarmların baypas edilmesi.</b> Operasyonu sürdürmek için kesme devre dışı bırakılmış — ardından kaza.</li>
   <li><b>Sıralamanın bozulması.</b> Süpürme atlanıp doğrudan havalandırma yapılmış.</li>
   <li><b>Bakım eksikliği.</b> P/V valfleri yapışmış, su kilidi donmuş, analizör kalibre edilmemiş.</li>
   <li><b>Eğitim eksikliği.</b> Ekip alarmın ne anlama geldiğini bilmiyor, yanlış müdahale ediyor.</li></ol>
   <div class="note"><b>Özet ilke:</b> IGS pasif bir yardımcı sistem değil, <b>aktif bir emniyet sistemidir</b>. Çalışır durumda tutulması, doğru işletilmesi ve düzenli test edilmesi köprüüstü ve makine dairesinin ortak sorumluluğudur.</div>`},

  m7:['Kargo Pompaları ve Buhar', 'Türbinler, kazan yükü, IG kalitesi'],

  l26:{t:'Buhar türbinli kargo pompaları',
    hud:['Kargo Pompaları',
      '3 adet buhar türbini tahrikli dikey santrifüj pompa. Neden elektrik motoru değil?'],
    doc:`<h4>Neden buhar türbini?</h4>
   <ul><li><b>Kıvılcım riski yok:</b> Pompa dairesi tehlikeli mahaldir. Buhar türbini elektrikli tahrikin ateşleme riskini taşımaz; türbin kargo bloğunun dışında, şaft ise sızdırmaz bir gland ile pompa dairesine iner.</li>
   <li><b>Sürekli değişken devir:</b> Türbin devri buhar nozul valfleri ile kademesiz ayarlanır. Tahliye debisi böylece kıyı kabul kapasitesine ve IGS kapasitesine göre ayarlanabilir.</li>
   <li><b>Yüksek güç yoğunluğu:</b> 4.000-5.000 m³/h kapasiteli bir pompa için gereken güç, buharla kompakt biçimde sağlanır.</li>
   <li><b>Buhar zaten var:</b> Kazan, IGS için baca gazı üretirken aynı zamanda türbin buharını da sağlar.</li></ul>
   <h4>Tesis düzeni</h4>
   <dl class="kv">
   <dt>Pompa sayısı</dt><dd>3 × dikey santrifüj, her biri 4.200 m³/h</dd>
   <dt>Toplam kapasite</dt><dd>~12.600 m³/h + stripping pompası 260 m³/h</dd>
   <dt>Tahrik</dt><dd>Buhar türbini, ~4.300 rpm, governor kontrollü</dd>
   <dt>Egzoz</dt><dd>Kondensere; kondensat kazana geri döner</dd>
   <dt>Emiş</dt><dd>Kargo emiş ana hattından, tank emiş valfleri üzerinden</dd>
   <dt>Basma</dt><dd>Ortak basma hattı → kargo manifoldu → kıyı</dd></dl>
   <h4>Türbin korumaları</h4>
   <table><tr><th>Koruma</th><th>Neden</th></tr>
   <tr><td>Aşırı devir (overspeed) trip</td><td>Ani yük kaybında türbin kaçar; mekanik hasar</td></tr>
   <tr><td>Düşük yağlama yağı basıncı</td><td>Yatak hasarı</td></tr>
   <tr><td>Yüksek titreşim / eksenel kaçış</td><td>Rotor teması</td></tr>
   <tr><td>Emiş kaybı (kavitasyon)</td><td>Tank boşaldığında pompa hava çeker</td></tr>
   <tr><td>Aşırı vakum (IGS kaybı)</td><td>Tank çökme riski — pompalar durdurulur</td></tr></table>
   <div class="note dgr"><b>IGS ile bağ:</b> Pompaların çektiği her m³ kargonun yerini inert gaz almalıdır. Bu yüzden IGS fan kapasitesi maksimum tahliye debisinin en az <b>%125</b>’i olmak zorundadır. Sağdaki panelde <b>Kargo Debisi</b> göstergesi <b>Gaz Debisi</b> göstergesini aşarsa basınç düşmeye başlar.</div>`},

  l27:{t:'Zincir: pompa → buhar → kazan → IG kalitesi',
    hud:['Sistem Bağlantısı',
      'Kargo pompalarının buhar talebi kazan yükünü, kazan yükü de baca gazı O₂ değerini belirler.'],
    steps:[
      ['Başlangıç: pompalar duruyor',
       'Sistem devrede ama kargo pompaları çalışmıyor. Buhar talebi yalnızca gemi ihtiyacı ve biraz buhar dump kadar — kazan yükü düşük.'],
      ['Düşük kazan yükü = yüksek O₂',
       'Kazan az yükte çalışırken yanma için fazla hava verilir. Baca gazındaki O₂ yükselir ve besleme gazı kalitesi bozulur. Analizörü izleyin.'],
      ['Kargo pompalarını çalıştır',
       '3 türbin devreye alınıyor. Buhar talebi fırlıyor, kazan yükü yükseliyor.'],
      ['Kazan yükü yükseliyor',
       'Buhar talebi arttı → kazan yükü arttı → yanma iyileşti → baca gazı O₂ düştü. IG kalitesi kendiliğinden düzeliyor.'],
      ['Pompaları durdur — ne olur?',
       'Tahliye bitti, türbinler durdu. Buhar talebi düştü, kazan yükü de düşecek ve O₂ yeniden yükselecek.'],
      ['O₂ yeniden yükseliyor',
       'Kazan yükü düştüğü için baca gazı O₂ değeri tekrar tırmanıyor. Bu, gerçek gemilerde en sık karşılaşılan IG kalite sorunudur.'],
      ['Çözüm: buhar dump valfi',
       'Buhar kondensere by-pass edilerek kazan yükü yapay olarak yükseltilir. Kargo pompası çalışmasa bile IG kalitesi korunur.'],
      ['Kalite düzeldi',
       'Kazan yükü yükseldi, O₂ tekrar %5’in altına indi. Bu zinciri unutmayın: POMPA → BUHAR → KAZAN → O₂.'],
      ['Özet',
       'IGS tek başına çalışan bir kutu değildir. Kargo, buhar ve yanma sistemleri ile birlikte tek bir bütündür.']],
    doc:`<h4>Bağımlılık zinciri</h4>
   <p><code>Kargo pompası devri → buhar talebi → kazan yükü → yanma hava fazlası → baca gazı O₂ → IG kalitesi → tank atmosferi</code></p>
   <table><tr><th>Durum</th><th>Kazan yükü</th><th>Baca gazı O₂</th><th>Sonuç</th></tr>
   <tr><td>3 pompa tam devir</td><td>~%95</td><td>~%2</td><td>Mükemmel IG kalitesi</td></tr>
   <tr><td>1 pompa yarım devir</td><td>~%25</td><td>~%8</td><td>Sınırda — alarm</td></tr>
   <tr><td>Pompalar durmuş</td><td>~%12</td><td>~%9-10</td><td>Kalite yetersiz, teslim kesilir</td></tr>
   <tr><td>Pompa yok + buhar dump</td><td>~%90</td><td>~%2</td><td>Kalite korunur</td></tr></table>
   <div class="note"><b>Pratik kural:</b> Tahliye biterken veya pompa devri düşürülürken buhar dump valfini açmayı unutmayın; aksi hâlde tam da tankları toparlarken IG kalitesi bozulur.</div>`},

  l28:{t:'Tam tahliye operasyonu',
    hud:['Tahliye',
      '3 pompa, 12 kargo tankı, IG dengesi. Kargo debisi gaz debisini aşmamalı.'],
    steps:[
      ['Tahliye öncesi durum',
       'Tanklar dolu ve inert. IGS devrede, gaz kalitesi doğrulanmış, güverte basıncı pozitif.'],
      ['Manifold bağlantısı ve hat düzeni',
       'Kıyı kolu bağlandı, master valfler ve tank emiş valfleri açıldı. Güverte izolasyonu açık, mast riser KAPALI (gaz tankta kalmalı).'],
      ['İlk pompa — düşük devir',
       'KP-1 düşük devirde başlatılır. Hat basıncı ve tank basıncı izlenir.'],
      ['Debiyi kademeli artır',
       'Basınç dengeli. İkinci ve üçüncü pompa devreye alınıyor, devir yükseltiliyor.'],
      ['Denge kontrolü',
       'Sağ panelde Kargo Debisi ile Gaz Debisini karşılaştırın. IG debisi kargo debisinden BÜYÜK olmalıdır.'],
      ['Tanklar boşalıyor',
       'Tank seviyeleri düşüyor, yerini inert gaz alıyor. Tank çubuklarının altındaki koyu çizgi kargo seviyesidir.'],
      ['Stripping ve tamamlama',
       'Seviyeler düşünce ana pompalar kademeli olarak devirden düşürülür, stripping pompası devreye alınır.'],
      ['Tahliye tamamlandı',
       'Pompalar durduruldu. Tanklar boş ama İNERT ve pozitif basınçta. Buhar dump açık kalmalı — yoksa IG kalitesi bozulur.']],
    doc:`<h4>Tahliye sırasında izlenecekler</h4>
   <ul><li><b>Güverte basıncı</b> — pozitif ve stabil; düşerse debiyi azaltın</li>
   <li><b>Kargo debisi / IG debisi oranı</b> — IG daima üstte olmalı</li>
   <li><b>Besleme O₂</b> — %5’in altında</li>
   <li><b>Tank seviyeleri</b> — dengeli düşmeli, trim ve stabilite korunmalı</li>
   <li><b>Türbin devirleri ve yatak sıcaklıkları</b></li></ul>
   <div class="note warn"><b>Debi ayarı:</b> Tahliye hızını belirleyen üç sınır vardır — kıyı kabul kapasitesi, pompa kapasitesi ve <b>IGS kapasitesi</b>. Hangisi küçükse operasyonu o belirler.</div>`},

  m8:['Senaryolar', 'Serbest işletme + 10 anormal durum'],

  s0:{t:'Serbest İşletme — Kontrol İstasyonu',
    hud:['Serbest İşletme',
      'Sağ paneldeki KONTROL sekmesinden tesisi kendiniz işletin. Rehber yok, sonuçlar gerçek.'],
    doc:`<h4>Kontrol istasyonu</h4>
   <p>Sağ panelin üstündeki <b>KONTROL</b> sekmesi, tesisin tamamını elinize verir. Ders adımlarını takip etmek zorunda değilsiniz — valfleri, fanları, pompaları ve kazanı kendiniz işletir, sonucu enstrümanlardan ve 3B sahneden izlersiniz.</p>
   <h4>Neler var?</h4>
   <table><tr><th>Grup</th><th>Kontroller</th></tr>
   <tr><td><b>İşletme Modu</b></td><td>Boşta · İnertleme · Takviye · Süpürme · Gaz-Free · Yükleme · Tahliye · COW</td></tr>
   <tr><td><b>Hazır Durumlar</b></td><td>Sıfırla · Devrede · Yüklü sefer · Tahliyeye hazır · Boş/HC dolu</td></tr>
   <tr><td><b>IGS Tesisi</b></td><td>Yıkayıcı ve su kilidi pompaları, 2 fan, taze hava modu, baca gazı/vent/geri tepme/güverte izolasyon/mast riser valfleri</td></tr>
   <tr><td><b>Basınç Kontrolü</b></td><td>Gaz ayar valfi (otomatik/manuel), basınç set değeri</td></tr>
   <tr><td><b>Buhar / Kazan</b></td><td>Buhar dump valfi, kazan yükü göstergesi</td></tr>
   <tr><td><b>Kargo Pompaları</b></td><td>KP-1/2/3 çalıştır-durdur ve devir, stripping pompası, yükleme debisi</td></tr>
   <tr><td><b>Tank Valfleri</b></td><td>14 tankın branşman valfi tek tek + toplu komutlar</td></tr>
   <tr><td><b>IGG</b></td><td>İnert gaz jeneratörü: başlat/durdur (süpürme → ateşleme → yük), yakıt, çıkış valfi, yük set</td></tr>
   <tr><td><b>O₂ Analizörü</b></td><td>Güç, ısınma göstergesi, sıfır/span kalibrasyonu — doğrulanmadan güverte izolasyonu açılmaz</td></tr>
   <tr><td><b>Kargo ve Ortam</b></td><td>Tatlı / ekşi (H₂S) ham petrol, gün-gece sıcaklık döngüsü (termal nefes alma), ortalama sıcaklık ve salınım</td></tr>
   <tr><td><b>Kapalı Mahal Girişi</b></td><td>Tank seç → izin formu: canlı ölçümler, portatif fan, kontrol listesi, gaz-free sertifikası</td></tr>
   <tr><td><b>Değerlendirme Oturumu</b></td><td>İlk kumandada başlar; kural ihlalleri puan düşürür; IG kayıt defteri ve rapor (Rapor)</td></tr>
   <tr><td><b>Arıza Enjeksiyonu</b></td><td>11 arıza + elektrik kesintisi + kilitleme baypası (eğitmen paneli)</td></tr></table>
   <h4>Denemeye değer alıştırmalar</h4>
   <ol><li><b>Devreye alma:</b> Sıfırla → su pompaları → baca gazı valfi → vent aç → fan çalıştır → O₂ ≤ %5 bekle → mast aç → güverte izolasyonu aç → tank valfleri aç.</li>
   <li><b>%125 kuralı:</b> Tahliyeye hazır → 3 pompayı tam devirde çalıştır ama tek fan bırak. Basıncın nasıl çöktüğünü izleyin.</li>
   <li><b>Buhar zinciri:</b> Pompaları durdurun, buhar dump kapalıyken kazan yükünün ve O₂’nin nasıl gittiğini izleyin.</li>
   <li><b>Vent yolu:</b> Mast riser kapalıyken tank valflerini açın; P/V valflerinin kalkışını görün.</li>
   <li><b>Arıza:</b> Su kilidi seviye kaybını enjekte edin ve otomatik kesmeyi gözlemleyin.</li></ol>
   <div class="note warn"><b>Not:</b> Serbest işletmede hiçbir koruma sizi uyarmaz — alarm ve kesmeler gerçek sistemdeki gibi davranır, ama kararlar tamamen sizindir. Hatanın sonucunu görmek, doğrusunu ezberlemekten daha öğreticidir.</div>`},

  s1:{t:'SEN-1 · Yüksek oksijen (kazan yükü kaybı)',
    hud:['Yüksek O₂',
      'Tahliye biterken pompalar yavaşladı, kazan yükü düştü, besleme O₂ yükseliyor.'],
    steps:[
      ['Durum',
       'Tahliyenin son safhası. Pompalar düşük devirde, buhar talebi az. Besleme O₂ tırmanıyor ve %8 sınırına yaklaşıyor.'],
      ['Gözlem',
       'Kazan yükü %20 civarında. Yıkayıcı ve fanlar normal, sıcaklık normal. Sorun gaz kaynağında.'],
      ['Otomatik kesme devrede',
       'O₂ %8’i aştı; güverte izolasyon valfi otomatik kapandı. Tanklara gaz gitmiyor, tahliye sürüyorsa basınç düşecek.'],
      {q:'Bu durumda ilk yapılacak nedir?', o:[
        ['Kargo tahliyesini durdur, buhar dump ile kazan yükünü yükselt, kalite düzelene kadar gazı atmosfere ver',
         'Doğru. IGS uygun gaz veremiyorsa kargo operasyonu durdurulur. Kazan yükü buhar dump ile yükseltilir; gaz vent hattından atmosfere verilerek O₂’nin düşmesi beklenir.'],
        ['Otomatik kesmeyi baypas edip güverte izolasyonunu elle aç',
         'Kesinlikle hayır. Emniyet bariyerini devre dışı bırakmak yasaktır; tank atmosferi bozulur.'],
        ['Pompa devrini artır, debi artınca sorun çözülür',
         'Kısmen mantıklı ama yanlış sıra. Debi artınca kazan yükü gerçekten yükselir, ancak bu sırada kalitesiz gaz tanka basılmaya devam eder ve tank atmosferi bozulur. Önce operasyon durdurulur.'],
        ['İkinci IG fanını devreye al',
         'Hayır. Fan sayısı debiyi artırır, gazın O₂ içeriğini değiştirmez. Sorun yanma kalitesindedir.']]},
      ['Müdahale',
       'Tahliye durduruldu, buhar dump açıldı, gaz atmosfere yönlendirildi.'],
      ['Normale dönüş',
       'O₂ ≤ %5. Güverte izolasyonu açılıp tahliyeye devam edilebilir. Olay kaydedilir.']]},

  s2:{t:'SEN-2 · Yüksek basınç (vent yolu kapalı)',
    hud:['Yüksek Basınç',
      'İnertleme sırasında mast riser kapalı unutuldu. Basınç hızla tırmanıyor.'],
    steps:[
      ['Durum',
       'Tanklara inert gaz basılıyor ancak yer değiştiren gazın çıkış yolu açılmamış. Basınç yükseliyor.'],
      ['P/V valfleri kalkıyor',
       'Basınç 1400 mmWG’yi aştı; tank P/V valfleri açıldı ve gaz atmosfere kaçıyor. Bu normal işletme değil, emniyet cihazının devreye girmesidir.'],
      ['P/V breaker devrede',
       'Basınç 2000 mmWG’yi de aştı; sıvı dolgulu P/V breaker son bariyer olarak devreye girdi. Yüksek basınç alarmı aktif.'],
      {q:'Bu basınç seviyesinin gerçek tehlikesi nedir?', o:[
        ['Tank üst yapısı, güverte plakası ve conta/kaynaklar zorlanır; kalıcı deformasyon ve kaçak oluşabilir',
         'Doğru. P/V valfleri ve breaker koruma sağlar ama tasarım sınırına dayanmak yapısal hasar, conta patlaması ve güvertede hidrokarbon kaçağı riski yaratır.'],
        ['Hiçbir tehlike yok, emniyet valfleri zaten var',
         'Yanlış. Emniyet cihazları son çare içindir, normal işletme aracı değildir. Ayrıca kalkan valfler güvertede gaz birikmesine yol açar.'],
        ['Tank O₂ içeriği yükselir',
         'Hayır. Yüksek basınçta gaz DIŞARI kaçar; hava girmez. O₂ sorunu vakumda oluşur.'],
        ['İnert gaz fanları zarar görür',
         'İkincil bir etki olabilir ama esas risk tank ve güverte yapısıdır.']]},
      ['Müdahale',
       'Gaz ayar valfi kısılıyor ve mast riser açılıyor. Basınç normale iniyor.'],
      ['Basınç normale döndü',
       'Yer değiştiren gaz artık mast riserdan atılıyor; basınç 100-400 mmWG bandında dengeleniyor.'],
      ['Ders',
       'Tanka gaz basmadan ÖNCE çıkış yolu açılır. Devreye alma prosedüründe mast riser adımı, tank branşman adımından önce gelir.']]},

  s3:{t:'SEN-3 · Alçak basınç ve vakum (IG yetersiz)',
    hud:['Vakum',
      'Tahliye debisi IG kapasitesini aştı. Basınç düşüyor, vakum ve hava girişi riski.'],
    steps:[
      ['Durum',
       '3 pompa tam devirde (~12.600 m³/h) ama IGS tek fanla çalışıyor (~8.000 m³/h). Kargo debisi gaz debisini aşıyor.'],
      ['Basınç düşüyor',
       'Sağ panelde Kargo Debisi > Gaz Debisi. Güverte basıncı 100 mmWG’nin altına iniyor.'],
      ['Vakum ve hava girişi',
       'Basınç negatife geçti. Tank P/V valfleri vakum tarafında açıldı ve tanklara HAVA giriyor. Tank O₂ değerlerini izleyin.'],
      {q:'Bu durumdaki en ciddi risk hangisidir?', o:[
        ['Tanka giren hava atmosferi inert olmaktan çıkarır — yanıcı karışım oluşabilir',
         'Doğru. Yapısal çökme de ciddidir ama esas tehlike, hidrokarbon buharı zengin tanka hava girerek karışımın yanıcı bölgeye taşınmasıdır.'],
        ['Kargo pompaları kavitasyon yapar',
         'Olabilir, ama ikincil bir sonuçtur.'],
        ['Kargo kıyıya daha yavaş gider',
         'Bu bir emniyet sorunu değil, verim sorunudur.'],
        ['IG hattı korozyona uğrar',
         'İlgisiz. Korozyon SO₂ ve yoğuşmadan kaynaklanır.']]},
      {q:'Doğru müdahale sırası nedir?', o:[
        ['Kargo pompalarını yavaşlat/durdur → ikinci fanı devreye al → basınç toparlanınca atmosferi ölçüp yeniden inertle',
         'Doğru. Önce dengeyi bozan tarafı (pompa debisi) azaltın, sonra IG kapasitesini artırın. Hava girdiği için atmosfer yeniden doğrulanmalı ve gerekirse yeniden inertlenmelidir.'],
        ['Mast riseri aç, basınç dengelensin',
         'Felaket olur. Negatif basınçta mast riser açılırsa doğrudan atmosferden HAVA emilir.'],
        ['Tahliyeye devam et, P/V valfleri işini yapıyor',
         'Hayır. Vakum rölyefi hava alarak tankı koruyor ama atmosferi bozuyor. Operasyon durdurulmalıdır.'],
        ['Gaz ayar valfini tamamen kapat',
         'Ters etki. Bu, tanka giden gazı büsbütün keser ve vakumu derinleştirir.']]},
      ['Müdahale',
       'Pompalar durduruldu, ikinci fan devreye alındı, gaz ayar valfi açıldı.'],
      ['Yeniden inertleme',
       'Basınç toparlandı ama tanklara hava girdi. Tahliyeye devam etmeden önce her tank ölçülüp O₂ < %8 doğrulanmalıdır.'],
      ['Ders',
       'IG kapasitesi tahliye debisinin %125’i olmalıdır. Tek fanla tam debi tahliye yapılamaz.']]},

  s4:{t:'SEN-4 · Kargo pompası türbin trip',
    hud:['Türbin Trip',
      'Tahliye sürerken KP-1 türbini düşük yağ basıncından trip etti.'],
    steps:[
      ['Durum',
       '3 pompa ile tahliye sürüyor, denge normal.'],
      ['ARIZA — KP-1 trip etti',
       'Düşük yağlama yağı basıncı nedeniyle türbin kapandı. Debi aniden düştü, hat basıncı sıçradı.'],
      {q:'Türbin tripinin IGS açısından ANLIK etkisi nedir?', o:[
        ['Kargo debisi düştüğü için güverte basıncı YÜKSELİR — IG fazla gelmeye başlar',
         'Doğru. Ani debi kaybında IG üretimi aynı kalır ama tüketim düşer; basınç yükselir. Gaz ayar valfi bunu otomatik dengeler ama izlenmelidir. Ayrıca buhar talebi düştüğü için kazan yükü ve gaz kalitesi de değişir.'],
        ['Basınç düşer ve vakum oluşur',
         'Ters. Vakum, kargo debisinin IG debisini AŞTIĞI durumda oluşur. Burada tam tersi olur.'],
        ['Tank O₂ içeriği aniden yükselir',
         'Hayır. Hava girişi olmadığı sürece O₂ değişmez.'],
        ['Su kilidi seviyesi düşer',
         'İlgisiz.']]},
      ['İkincil etki: buhar talebi',
       'Bir türbin durunca buhar talebi düştü; kazan yükü ve dolayısıyla gaz kalitesi de etkileniyor. Zincir tekrar işliyor.'],
      ['Müdahale',
       'KP-1 izole edildi, yağlama sistemi kontrol edilecek. Kalan iki pompayla ve buhar dump ile operasyon dengeleniyor.'],
      ['Denge sağlandı',
       'Debi düştü ama IG kapasitesi hâlâ yeterli. Kargo planı ve kıyı bilgilendirilir.']]},

  s5:{t:'SEN-5 · O₂ analizörü arızası',
    hud:['Analizör Arızası',
      'Sabit analizör %1,2 gösteriyor ama portatif cihaz tanklarda %9 ölçüyor.'],
    steps:[
      ['Durum',
       'Sabit analizör sürekli %1,2 gösteriyor — şüpheli derecede sabit ve düşük. Güverte devriyesi portatif cihazla tankta %9 O₂ ölçtü.'],
      {q:'Sabit analizörün yanlış DÜŞÜK okuması neden bu kadar tehlikelidir?', o:[
        ['Sistem "her şey yolunda" gösterir; kalitesiz gaz tanklara basılır ve kimse fark etmez',
         'Doğru. Yanlış düşük okuma, yüksek O₂ alarmını ve otomatik kesmeyi de devre dışı bırakır. Bariyerlerin hepsi aynı sensöre bağlıdır — bu yüzden çapraz doğrulama zorunludur.'],
        ['Analizör alarm verir ve sistem durur',
         'Hayır. Düşük okumada alarm oluşmaz; tehlike tam da budur.'],
        ['Tank basıncı yanlış ölçülür',
         'İlgisiz — ayrı bir ölçüm devresi.'],
        ['Kazan yükü yanlış hesaplanır',
         'İlgisiz.']]},
      {q:'Ne yapılmalı?', o:[
        ['Tanklara gaz beslemesini durdur, analizörü sıfır ve span ile kalibre et, numune hattı akışını/filtresini kontrol et',
         'Doğru. Ölçüme güvenilmiyorsa operasyon durdurulur. Kalibrasyon (sıfır gazı + temiz hava %20,9), numune akışı, su tutucu ve filtre kontrol edilir. Doğrulanana kadar portatif ölçümlere göre çalışılır ve kayıt tutulur.'],
        ['Portatif cihaza güven, operasyona devam et',
         'Yetersiz. Sabit analizör kayıt zorunluluğunun parçasıdır ve otomatik kesmeleri besler. Arızalı bırakılamaz.'],
        ['Analizörü devre dışı bırak, alarmı sustur',
         'Kesinlikle hayır. Emniyet bariyerini kaldırmak olur.'],
        ['Tank valflerini kapat ve beklemeye devam et',
         'Eksik. Doğru ama yetersiz — kök neden giderilmelidir.']]},
      ['Müdahale',
       'Besleme durduruldu, analizör kalibre edildi ve numune hattı temizlendi. Gerçek O₂ değeri ortaya çıktı.'],
      ['Gerçek durum görünür oldu',
       'Kazan yükü düşük olduğu için gaz gerçekten kötüymüş. Buhar dump ile kalite düzeltiliyor.'],
      ['Tankların yeniden inertlenmesi',
       'Kalitesiz gaz basılmış tanklar yeniden inertlenir ve ölçümle doğrulanır.']]},

  s6:{t:'SEN-6 · Elektrik kesintisi (blackout)',
    hud:['Blackout',
      'Tahliye sırasında elektrik kesintisi — IG fanları ve kontrol sistemi durdu.'],
    steps:[
      ['Durum',
       'Tahliye sürerken jeneratör devre dışı kaldı. IG fanları durdu, otomatik kontrol ve analizör beslemesi kesildi.'],
      ['Kritik nokta',
       'Buhar türbinleri elektrikten BAĞIMSIZ olduğu için kargo pompaları çalışmaya devam ediyor — ama IG beslemesi durdu. Basınç hızla düşüyor.'],
      {q:'Buhar türbinli pompaların blackoutta çalışmaya devam etmesi neden ekstra tehlike yaratır?', o:[
        ['IG beslemesi durduğu hâlde kargo çekilmeye devam eder — vakum ve hava girişi çok hızlı gelişir',
         'Doğru. Elektrikli pompalar blackoutta kendiliğinden dururdu. Buhar türbini durmaz; bu yüzden blackout prosedüründe kargo pompalarının DERHAL elle durdurulması yer alır.'],
        ['Türbinler aşırı devir yapar',
         'Governor mekaniktir, devri korur. Esas sorun bu değildir.'],
        ['Buhar basıncı düşer',
         'Kazan çalıştığı sürece buhar devam eder.'],
        ['Kargo kıyıya gitmeyi durdurur',
         'Tam tersi — devam eder, sorun budur.']]},
      ['Acil müdahale',
       'Kargo pompaları elle durduruluyor, manifold valfleri kapatılıyor, kıyı uyarılıyor.'],
      ['Güç geri geldi',
       'Acil jeneratör devrede. IG fanları yeniden çalıştırılıyor, sistem tam prosedürle devreye alınıyor.'],
      ['Atmosfer doğrulaması',
       'Vakum sırasında hava girdiyse tanklar yeniden inertlenmelidir. Ölçüm yapılmadan tahliyeye devam edilmez.'],
      ['Ders',
       'Blackout prosedürü, IGS ve kargo pompalarının farklı enerji kaynaklarından beslendiğini dikkate almalıdır.']]},

  s7:{t:'SEN-7 · Yükleme sırasında aşırı basınç',
    hud:['Yükleme Basıncı',
      'Kıyı yükleme hızını artırdı; vent kapasitesi yetmiyor, tank basıncı yükseliyor.'],
    steps:[
      ['Durum',
       'Yükleme sürüyor. Kıyı debiyi 18.000 m³/h’e çıkardı ve mast riser valfi yalnızca kısmen açık bırakılmış. Yer değiştiren gaz yeterince atılamıyor.'],
      ['Basınç tırmanıyor',
       'Tank P/V valfleri kalkma sınırına yaklaşıyor. Güvertede hidrokarbon buharı birikme riski var.'],
      {q:'Doğru müdahale nedir?', o:[
        ['Kıyıdan yükleme hızının düşürülmesini iste; gerekirse yüklemeyi durdur',
         'Doğru. Yükleme hızı, gemi vent kapasitesini aşamaz. Gemi/kıyı emniyet kontrol listesinde azami yükleme hızı üzerinde mutabakat vardır ve aşılıyorsa operasyon durdurulur.'],
        ['Tank P/V valflerini elle aç',
         'Hayır. P/V valfleri otomatik emniyet cihazıdır; elle müdahale hem yasak hem de gaz birikmesini güvertede artırır.'],
        ['IG fanlarını çalıştır',
         'Ters etki. Yüklemede tanktan gaz ÇIKAR; içeri gaz basmak basıncı daha da yükseltir.'],
        ['Güverte izolasyon valfini aç',
         'Yararsız. Tesis durmuş durumda; asıl sorun vent kapasitesi ile yükleme debisi uyumsuzluğudur.']]},
      ['Müdahale',
       'Mast riser valfi tam açıldı ve kıyı ile temas kurularak yükleme hızı 11.000 m³/h’e düşürüldü.'],
      ['Denge sağlandı',
       'Basınç güvenli bandda. Yükleme normal hızda sürüyor.'],
      ['Ders',
       'Azami yükleme hızı, geminin vent (mast riser / buhar dönüş) kapasitesi ile sınırlıdır ve yükleme öncesi kıyı ile yazılı olarak kararlaştırılır.']]},

  s8:{t:'SEN-8 · Su kilidi donması (soğuk iklim)',
    hud:['Donma',
      'Kış seferi. Su kilidi ısıtması arızalı, seviye ölçümü şüpheli.'],
    steps:[
      ['Durum',
       'Dış hava -8°C. Güverte su kilidinin buhar ısıtması arızalanmış. Seviye göstergesi donmuş olabilir; besleme hattında akış görülmüyor.'],
      ['Neden ölümcül',
       'Donmuş bir su kilidi bariyer görevi yapmaz. Tank basıncı 600 mmWG iken hidrokarbon gazının makine dairesine geçme riski doğar.'],
      {q:'Donmuş su kilidi ile ilgili en yanıltıcı nokta nedir?', o:[
        ['Seviye göstergesi "dolu" gösterebilir; buz seviyeyi doğru göstermez ve su akışı olmadığı hâlde alarm gecikebilir',
         'Doğru. Donma, hem bariyeri hem de göstergeyi aldatır. Bu yüzden soğuk iklimde ısıtma, besleme akışı ve taşma hattı FİZİKSEL olarak doğrulanır — göstergeye güvenilmez.'],
        ['Buz aslında daha iyi bir bariyerdir',
         'Hayır. Buz kanallar bırakır, çatlar ve gaz geçişine izin verebilir; ayrıca genleşerek gövdeye hasar verir.'],
        ['Donma yalnızca su tüketimini artırır',
         'Hayır, doğrudan emniyet bariyerini ortadan kaldırır.'],
        ['Isıtma olmadan da su akışı devam eder',
         'Yanlış — hat ve hazne donarsa akış durur.']]},
      ['Müdahale',
       'IGS durduruldu ve güverte izolasyon valfi kapatıldı. Isıtma onarıldı, hat çözüldü, seviye ve akış gözle doğrulandı.'],
      ['Kış seferi önlemleri',
       'Isıtma devrede, drenajlar kontrol edildi, taşma hattı açık. Sistem tam prosedürle yeniden devreye alınabilir.'],
      ['Ders',
       'Soğuk iklimde su kilidi, P/V valfleri, P/V breaker ve drenajlar donmaya karşı ayrı ayrı korunur ve fiziksel olarak kontrol edilir.']]},

  s9:{t:'SEN-9 · Tam sefer döngüsü (referans operasyon)',
    hud:['Sefer Döngüsü',
      'Tahliye → süpürme → gazdan arındırma → inertleme → yükleme. Tam döngü.'],
    steps:[
      ['1 · Yüklü varış',
       'Tanklar dolu, inert (O₂ %4) ve pozitif basınçta. Tahliye limanına varıldı.'],
      ['2 · Tahliye',
       'Manifold bağlandı, 3 pompa devreye alındı. IG debisi kargo debisinin üstünde tutuluyor.'],
      ['Tanklar boşalıyor',
       'Seviyeler düşerken yerini inert gaz alıyor. Basınç pozitif kalıyor.'],
      ['3 · Tahliye tamam, pompalar durdu',
       'Tanklar boş ama HC buharı zengin. Buhar dump açılarak IG kalitesi korunuyor.'],
      ['4 · Süpürme (1P tankı)',
       'Giriş için hazırlanacak 1P tankı inert gazla süpürülüyor; HC %2’nin altına indiriliyor.'],
      ['Süpürme sürüyor',
       'HC eğrisini trend grafiğinden izleyin.'],
      ['5 · Gazdan arındırma',
       'IGS izole edildi, fanlar taze hava moduna alındı. O₂ %21’e doğru yükseliyor.'],
      ['Havalandırma',
       'Tank giriş için hazırlanıyor. Ölçüm ve giriş izni olmadan girilmez.'],
      ['6 · Yeniden inertleme',
       'Bakım bitti. Yükleme öncesi tank yeniden inertlenmeli: O₂ < %8.'],
      ['İnertleme',
       'O₂ düşüyor. Diğer tanklar zaten inert; sadece açılan tank işleme alınıyor.'],
      ['7 · Yükleme',
       'Tüm tanklar inert. Mast riser açık, kıyıdan yükleme başlıyor.'],
      ['Yükleme sürüyor',
       'Yer değiştiren gaz mast riserdan atılıyor. Basınç pozitif ama P/V ayarının altında.'],
      ['8 · Döngü tamamlandı',
       'Tanklar dolu, inert ve pozitif basınçta. Sefer boyunca basınç izlenir, düşerse topping-up yapılır.']],
    doc:`<h4>Sefer döngüsünde IGS</h4>
   <table><tr><th>Safha</th><th>IGS görevi</th><th>Kritik değer</th></tr>
   <tr><td>Yüklü sefer</td><td>Pozitif basıncı korumak, topping-up</td><td>&gt; 100 mmWG</td></tr>
   <tr><td>Tahliye</td><td>Çıkan kargonun yerini doldurmak</td><td>IG debisi ≥ kargo debisi</td></tr>
   <tr><td>Balast seferi</td><td>Atmosferi inert tutmak</td><td>O₂ &lt; %8</td></tr>
   <tr><td>Süpürme</td><td>HC’yi düşürmek</td><td>HC &lt; %2</td></tr>
   <tr><td>Gazdan arındırma</td><td>Hava vermek</td><td>O₂ %20,9 · HC &lt; %1 LEL</td></tr>
   <tr><td>İnertleme</td><td>Yükleme öncesi hazırlık</td><td>O₂ &lt; %8</td></tr>
   <tr><td>Yükleme</td><td>Yer değiştiren gazı atmak</td><td>Basınç &lt; P/V ayarı</td></tr></table>`},

  s10:{t:'SEN-10 · Ekşi ham petrol: H₂S tehlikesi',
    hud:['H₂S',
      'Ekşi (yüksek kükürtlü) kargo yükleniyor; vent gazında H₂S. Güverte dedektörü alarm veriyor.'],
    steps:[
      ['Durum',
       'Ekşi ham petrol yüklü tanklar; yükleme sürüyor ve yer değiştiren gaz mast riserdan atılıyor. Gaz boşluğunda H₂S yüksek. Güverte H₂S dedektörü alarm veriyor.'],
      ['Gözlem',
       'Vent gazında H₂S > 10 ppm. Rüzgar gazı yaşam mahalline taşıyor olabilir. H₂S koku eşiği çok düşüktür ama yüksek derişimde koku alma duyusu felç olur — koku güvenilir uyarı değildir.'],
      {q:'Yükleme sırasında güvertede H₂S alarmı: ilk önlemler hangisidir?', o:[
        ['Güverte erişimini kısıtla, personeli rüzgar üstüne al, yaşam mahalli HVAC girişlerini kapat, gerekirse yükleme debisini düşür veya vapour return kullan',
         'Doğru. ISGOTT: H₂S riski olan kargoda güverte erişimi kontrol edilir, HVAC girişleri kapatılır, ölçüm sürdürülür, kişisel dedektör ve EEBD hazır tutulur.'],
        ['Mast riseri kapatıp gazı tankta tutmak',
         'Yanlış. Yükleme sürerken vent kapatılırsa aşırı basınç ve P/V kalkışı olur; gaz yine güverteye çıkar, üstelik kontrolsüz.'],
        ['Tankları taze hava ile havalandırmak',
         'Yanlış. Yüklü / inert tanka hava vermek atmosferi yanıcı bölgeye taşır.'],
        ['Alarmı susturup yüklemeye devam etmek',
         'Kesinlikle yanlış. H₂S 100 ppm üstünde dakikalar içinde öldürücüdür.']]},
      ['Müdahale',
       'Yükleme debisi düşürüldü, güverte erişimi kısıtlandı, yaşam mahalli HVAC kapatıldı, personel kişisel H₂S dedektörü ile çalışıyor.'],
      ['Tahliye sonrası',
       'Ekşi kargo boşaltıldıktan sonra kalıntı ve slop tankları H₂S üretmeye devam eder. Süpürme ve gaz-free sırasında ölçüm zorunludur; giriş sınırı 5 ppm.'],
      ['Ders',
       'H₂S: renksiz, çürük yumurta kokulu, havadan ağır. 10 ppm alarm / kısıtlama · 100 ppm koku kaybı · 500+ ppm hızlı bilinç kaybı. Ölçüm, rüzgar yönü, kişisel dedektör, EEBD.']],
    doc:`<h4>Hidrojen sülfür (H₂S)</h4>
   <table><tr><th>Derişim</th><th>Etki</th></tr>
   <tr><td>0,1-1 ppm</td><td>Koku eşiği (çürük yumurta)</td></tr>
   <tr><td>5 ppm</td><td>TLV-TWA — kapalı mahal giriş sınırı</td></tr>
   <tr><td>10 ppm</td><td>Güverte alarmı, erişim kısıtlaması, dedektör ve EEBD</td></tr>
   <tr><td>100 ppm</td><td>Koku alma duyusu felç olur; göz ve solunum yolu tahrişi</td></tr>
   <tr><td>500+ ppm</td><td>Dakikalar içinde bilinç kaybı ve ölüm</td></tr></table>
   <div class="note warn"><b>Kargo bilgisi:</b> Ekşi ham petrolde tank gaz boşluğu H₂S derişimi yüzlerce ppm olabilir. Yükleme öncesi kargo bilgi formu (MSDS) incelenir, güverte dedektörleri ve rüzgar yönü planlanır.</div>`},

  m9:['Değerlendirme', 'Bilgi sınavı ve özet'],

  l40:{t:'Hızlı referans kartı',
    hud:['Hızlı Referans',
      'Tüm kritik değerler ve sıralamalar tek sayfada.']},

  l41:{t:'Bilgi sınavı (30 soru)',
    hud:['Sınav',
      '30 soruluk değerlendirme. Geçme notu %70.']}
};
