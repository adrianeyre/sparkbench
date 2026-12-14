<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Bu **LCD 1602**'nin arkasında I2C sırt çantası denen küçük bir kart vardır. Sırt çantası iki I2C kablosunu, SDA ve SCL'yi, ekranın ihtiyaç duyduğu 16 kabloya çevirir. Böylece ekran yalnızca dört pin kullanır: güç, toprak, SDA ve SCL.

Sırt çantası 0x27 ya da 0x3F adresinde yanıt verir. Karşıtlık için mavi bir düğmesi ve arka ışığın yanması için takılı olması gereken bir jumper'ı vardır.

Bir kartın boş pini az olduğunda metin için kullanılır.
