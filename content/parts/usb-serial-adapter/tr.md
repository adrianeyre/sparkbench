<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**USB-seri dönüştürücü** (bir üreticinin çipinden dolayı çoğu zaman FTDI dönüştürücü denir), bilgisayarın USB'sini bir seri porta çevirir. Pro Mini tarzı kart gibi kendine ait USB'si olmayan bir karta Program yüklemenizi ve onunla Seri monitörü kullanmanızı sağlar.

Onu çapraz bağlayın: dönüştürücünün **TXD**'si (gönderdiği) kartın RX'ine, **RXD**'si (aldığı) kartın TX'ine ve **GND** GND'ye. VCC'si kartı besleyebilir. Bir atlama Ayarı, VCC ve sinyal düzeyleri için 5 V ya da 3.3 V'u seçer: karta uydurun, çünkü 3.3 V'luk bir karta giden 5 V ona zarar verir.

Bilgisayar portu açtığında DTR pini LOW olur; bu, kartı yeni bir Programa hazır olacak şekilde sıfırlar.
