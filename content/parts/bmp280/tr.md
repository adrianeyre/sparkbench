<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BMP280**, hava basıncını ve sıcaklığı ölçer. Hava basıncı, üstündeki havanın ağırlığıdır: deniz seviyesinde yaklaşık 1013 hPa, yükseldikçe daha az. Yani basıncı bilen bir kart yüksekliğini hesaplayabilir; kabaca her 0,12 hPa için 1 m. Basınç kötü havadan önce de düşer, barometrelerin yağmuru önceden bildirmesi bu yüzdendir.

Altı pinli küçük mor bir kart üzerindedir: VCC, GND, SCL, SDA, CSB ve SDO. Regülatörü yoktur, bu yüzden yalnızca 3,3 V ile çalışır: VCC'ye 5 V vermek ona zarar verir. CSB'ye dokunmazsan I2C ile 0x76 adresinde konuşur; SDO'yu yükseğe bağlarsan 0x77 olur. CSB'yi düşüğe çekersen kapatana kadar SPI'ye geçer: SCL saat, SDA veri girişi, SDO veri çıkışı olur.

Çip kendi kalibrasyon sayılarını tutar. Bir kütüphane bunları bir kez okur ve her ham okumayı derece ve paskala çevirmek için kullanır.
