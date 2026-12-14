<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**microSD kart modülü**, bir kartın üzerine dosya kaydedebilmesi için, örneğin birkaç saniyede bir okuma günlüğü tutmak için, bir microSD kartı tutar. Kart, SD kartla SPI üzerinden konuşur: SCK, MOSI, MISO ve CS. Yazdığın dosyalar Çalıştırma sürerken **SD card** panelinde görünür; orada onları okuyabilir ya da indirebilirsin.

Altı pinli bir başlığı olan küçük mavi bir kart üzerindedir: GND, VCC, MISO, MOSI, SCK ve CS. Bir SD kart 3,3 V ister, bu yüzden kartta bir regülatör ve bir seviye çevirici vardır. VCC'ye 5 V ver: 3,3 V'ta regülatör yetişemez ve SD kart sessiz kalır. Giriş pinleri 5 V sinyalleri kabul eder ve MISO 3,3 V ile yanıt verir; 5 V'luk kartlar bunu hâlâ yüksek olarak okur.

Buradaki SD kart sahtedir: Çalıştırmada yaşayan FAT benzeri bir dosya sistemi tutar. **Sıfırla**'ya bas, kart yine boş olur. Kartı çıkarmak ya da gücü kesmek dosyalarını korur. Bir kart 512 baytlık bloklar hâlinde yazılır, bu yüzden metin ona dosya boşaltıldığında (flush) ya da kapatıldığında ulaşır.
