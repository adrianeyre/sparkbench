<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Yuvarlak TFT ekran**, 1.28 inç genişliğinde bir dairede tam renk gösterir. Belleği yine de 240'a 240 piksellik kare bir resim tutar, ama yalnızca ortadaki daire görülebilir: köşelere çizdiğiniz her şey camın dışında kalır.

SCL (saat) ve SDA (veri) üzerinden SPI ile konuşur. CS onu seçer, DC komut mu veri mi olduğunu söyler ve RST onu yeniden başlatır. BL düşük çekildiğinde arka ışığı kapatır.

(120, 120) pikseline ortalanmış yuvarlak şeyler çizin: kadranlar, göstergeler ve saat ibreleri ona mükemmel uyar.

Kadranlar, göstergeler ve akıllı saat yüzleri için kullanılır.
