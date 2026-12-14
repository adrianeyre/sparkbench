# Erişilebilirlik Beyanı

_Son gözden geçirme: Aralık 2026_

## Uyumluluk durumu

Sparkbench, **Web İçeriği Erişilebilirlik Yönergeleri (WCAG) 2.2 AA düzeyini** karşılayacak şekilde geliştirilmiştir.

## Neler yaptık

- **Klavye erişimi**: her kontrol, menü ve iletişim kutusu yalnızca klavyeyle çalışır; odak çerçevesi açıkça görünür ve başka içeriğin arkasında asla kalmaz. Her sayfa bir "Tezgâha geç" bağlantısıyla başlar.
- **3B Tezgâh**: bileşenleri klavyeden yerleştirebilir, seçebilir, taşıyabilir ve kablolayabilirsin; devrenin parçaları Tezgâhın yanında listelenir, böylece hiçbir şey fareye veya sürüklemeye bağlı değildir. Bir şema görünümü aynı devreyi 2B olarak gösterir.
- **Ekran okuyucular**: her sayfanın kendi başlığı, tek bir ana başlığı ve etiketli bölgeleri vardır; her kontrolün bir adı vardır ve simülasyon sonuçları, hatalar ve kaydedilen çalışmalar gibi değişiklikler olduğu anda duyurulur.
- **Renk ve karşıtlık**: metnin arka planla karşıtlığı en az 4,5:1, kontrollerin, simgelerin ve odak çerçevelerinin ise en az 3:1'dir; hem açık hem koyu temada. Hiçbir şey yalnızca renkle gösterilmez.
- **Temalar**: Sparkbench cihazının açık veya koyu ayarını izler ve Windows Yüksek Karşıtlık Temalarına saygı gösterir.
- **Hareket**: animasyonlar kısadır ve cihazın azaltılmış hareket istediğinde kapatılır.
- **Yakınlaştırma ve yeniden akış**: sayfalar dar ekranlarda ve %400 yakınlaştırmada yeniden akar; metin aralığı içerik kaybolmadan değiştirilebilir.
- **Hedef boyutları**: her kontrol en az 24 × 24 piksel, dokunmatik ekranlarda ise en az 44 × 44 pikseldir.
- **Diller**: sayfanın dili ekran okuyucular için ayarlanır ve arayüzün sunulduğu şu dillerden seçimini izler: İngilizce, Almanca, Fransızca, İspanyolca, Portekizce (Brezilya), İtalyanca, Felemenkçe, Lehçe, Türkçe, Endonezce, İsveççe, Danca, Norveççe (Bokmål) ve Galce.
- **Otomatik denetim**: her bölüm ve iletişim kutusu, uçtan uca testlerle, açık ve koyu temada, WCAG 2.2 A ve AA'ya göre axe-core erişilebilirlik motoruyla denetlenir; klavye kullanımı gerçek bir tarayıcıda denetlenir.

## Bilinen sınırlamalar

- 3B Tezgâh, WebGPU veya WebGL 2 destekleyen bir tarayıcı gerektirir. Bu yoksa Tezgâh bunu söyler; dersler, quizler ve kütüphane yine de çalışır.
- 3B sahnenin kendisi ekran okuyuculara bir resim olarak görünür: içindekiler bunun yerine bileşen listesinden, özellikler panelinden ve şemadan okunur.

## Geri bildirim

Bir şeyi kullanmak zorsa lütfen ne yapmaya çalıştığını, hangi tarayıcıyı ve yardımcı teknolojiyi kullandığını belirterek [GitHub'da bir sorun aç](https://github.com/adrianeyre/sparkbench/issues). 5 iş günü içinde yanıt vermeyi hedefliyoruz.
