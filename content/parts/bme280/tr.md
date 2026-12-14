<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BME280**, tek bir çip üzerinde küçük bir hava istasyonudur. Sıcaklığı, nemi (havanın ne kadar su buharı taşıdığını, yüzde olarak) ve hava basıncını ölçer; basınç aynı zamanda deniz seviyesinden yüksekliğini de verir.

BMP280'e benzer ve aynı altı pine sahiptir: VCC, GND, SCL, SDA, CSB ve SDO. Yalnızca 3,3 V ile çalışır. I2C ile 0x76 adresinde (SDO yüksekse 0x77) ya da CSB düşüğe çekilince SPI ile konuşur. Çip kimliği BMP280'inkinden farklıdır, bu yüzden bir BMP280 kütüphanesi BME280'i başlatamaz, tersi de öyle.

BMP280 gibi, istediğinde ölçer (zorlamalı mod) ya da kendi kendine belli aralıklarla ölçer (normal mod) ve bir kütüphane ham sayılarını çipte saklanan kalibrasyon sayılarıyla gerçek birimlere çevirir.
