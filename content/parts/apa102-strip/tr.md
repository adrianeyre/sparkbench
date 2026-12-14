<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**APA102 LED şeridi**, her birinin kendi minicik çipi olan renkli LED'lerden oluşan bir sıradır. WS2812B tarzı bir şeritten farklı olarak iki giriş kablosu vardır: saat olan **CI** ve veri olan **DI**. Bu onu SPI yapar: her bit saat tıkladığında okunur, bu yüzden zamanlamanın tam olması gerekmez ve LED'ler çok hızlı güncellenebilir.

Bir çerçeve 32 sıfır bitiyle başlar. Sonra her LED 32 bit alır: 0 ile 31 arasında bir parlaklık, ardından mavi, yeşil ve kırmızı. İlk LED ilk çerçeveyi tutar ve gerisini ileri aktarır.

Uzun şeritler çok akım çeker, bu yüzden onlara kendi 5 V beslemelerini verin ve bunun toprağını kartın toprağına bağlayın.

Hızlı ışık efektleri ve göz yanılmasıyla görüntü oluşturan (persistence-of-vision) ekranlar için kullanılır.
