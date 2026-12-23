// Help window.
export default `
<h4>3B görünüm kontrolleri</h4>
<table><tr><th>İşlem</th><th>Kontrol</th></tr>
<tr><td>Döndür</td><td>Sol tuş ile sürükle</td></tr>
<tr><td>Kaydır (pan)</td><td>Sağ tuş / Shift + sürükle</td></tr>
<tr><td>Yakınlaştır</td><td>Fare tekerleği</td></tr>
<tr><td>Ekipman bilgisi</td><td>Etikete veya modele tıkla</td></tr></table>
<h4>Klavye kısayolları</h4>
<table><tr><th>Tuş</th><th>İşlev</th></tr>
<tr><td><code>Boşluk</code></td><td>Oynat / Duraklat</td></tr>
<tr><td><code>← →</code></td><td>Önceki / sonraki adım</td></tr>
<tr><td><code>L</code></td><td>Etiketler</td></tr><tr><td><code>C</code></td><td>Kesit görünüm</td></tr>
<tr><td><code>F</code></td><td>Gaz akışı animasyonu</td></tr><tr><td><code>W</code></td><td>Tel kafes</td></tr>
<tr><td><code>S</code></td><td>Deniz / dalga</td></tr><tr><td><code>R</code></td><td>Kamerayı sıfırla</td></tr>
<tr><td><code>Esc</code></td><td>Pencereyi kapat</td></tr></table>
<h4>Serbest işletme ve değerlendirme</h4>
<p>Sağ panelin üstündeki <b>KONTROL</b> sekmesi tam bir işletme istasyonudur: valfler, fanlar, <b>inert gaz jeneratörü (IGG)</b>, <b>O₂ analizörü</b> (ısınma / kalibrasyon), kargo pompaları, buhar dump, tank branşman valfleri, işletme modu, hazır durumlar, <b>kargo tipi ve gün/gece sıcaklık döngüsü</b>, <b>kapalı mahal giriş izni</b> ve arıza enjeksiyonu. İlk kumandayla bir <b>değerlendirme oturumu</b> başlar: kural ihlalleri puan düşürür, her simülasyon saatinde <b>IG kayıt defterine</b> giriş yapılır; <b>📒 Rapor</b> puan kırılımını, kayıt defterini ve alarm geçmişini gösterir (yazdırılabilir / kopyalanabilir).</p>
<p><b>Kilitlemeler:</b> fan başlatma (yıkayıcı suyu, su kilidi, gaz kaynağı, güç), güverte izolasyonu (doğrulanmış analizör + O₂ ≤ %5), IGG başlatma (yakıt, deniz suyu) ve giriş izinli tankın branşman valfi gerçek tesisteki gibi kilitlidir. Eğitmen kilitleri baypas edebilir; her baypas puan düşürür.</p>
<p><b>Alarmlar:</b> kritik alarm kornayı çaldırır (🔊 düğmesi ile kapatılır). <b>ONAYLA (ACK)</b> kornayı susturur; alarm koşulu giderilene kadar gösterge kalır. <b>GEÇMİŞ</b> oluşma / onay / temizlenme saatlerini listeler.</p>
<p><b>Tank basınçları:</b> branşman valfi açık tanklar güverte ana hattı ile dengelenir; valfi kapalı (izole) tank kendi basıncını taşır ve termal nefes alır. Tank satırındaki dikey çizgi basıncı gösterir (turuncu: düşük, kırmızı: P/V / vakum).</p>
<p><b>Kalıcı kayıt:</b> tamamlanan dersler, en iyi sınav notu, görünüm tercihleri ve oturum sonuçları bu tarayıcıda saklanır; sol alttaki düğme ile sıfırlanır.</p>
<h4>Program yapısı</h4>
<ul><li><b>Ders notu</b> — teorik içerik, tablo ve kurallar</li>
<li><b>Sistem turu</b> — kamera ekipmanlar arasında dolaşır, gaz akışı canlandırılır</li>
<li><b>Prosedür</b> — adımları tek tek uygularsınız, sistem gerçekçi tepki verir</li>
<li><b>Simülasyon</b> — inertleme, süpürme, tahliye gibi operasyonları izlersiniz</li>
<li><b>Arıza senaryosu</b> — teşhis ve müdahale kararı verirsiniz</li>
<li><b>Senaryo</b> — 10 anormal durum: yüksek O₂, yüksek/alçak basınç, vakum, türbin trip, analizör arızası, blackout, donma, H₂S</li>
<li><b>Sınav</b> — 30 soruluk değerlendirme, geçme notu %70</li></ul>
<h4>Enstrüman paneli</h4>
<p>Sağdaki panel gerçek bir IGS kontrol panelini taklit eder: besleme O₂, güverte basıncı, gaz sıcaklığı, debi, yıkayıcı ve su kilidi seviyeleri, ekipman durumları, tank atmosferleri, trend grafiği ve alarm kaydı.</p>
<div class="note">Bu simülatör eğitim amaçlıdır. Gerçek gemide daima geminin kendi <b>IGS işletme el kitabı</b>, kontrol listeleri ve şirket prosedürleri esas alınır.</div>`;
