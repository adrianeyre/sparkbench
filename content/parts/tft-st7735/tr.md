<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TFT ekran**, tam renk gösterir. Bu 1,8 inç boyutunda ve 128 x 160 pikseldir.

SPI üzerinden konuşur. CS onu seçer, A0 (DC de denir) komut mu veri mi olduğunu söyler ve RESET onu yeniden başlatır. LED pini arka ışığı yakar; onsuz ekran karanlık kalır.

Her piksel, RGB565 denen 16 bitlik bir renktir: 5 bit kırmızı, 6 bit yeşil ve 5 bit mavi. Bazı paneller kırmızıyla maviyi değiştirir; kütüphanenin ekranınızın hangi sekme rengine sahip olduğunu sormasının nedeni budur.

Renkli simgeler, göstergeler ve küçük resimler için kullanılır.
