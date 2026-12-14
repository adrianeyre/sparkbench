<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AHT20**, düşük maliyetli bir sıcaklık ve nem sensörüdür. Sıcaklığı yaklaşık ±0,3 °C, nemi yaklaşık ±2 % hassasiyetle okur; bu bir oda, bir dolap ya da bir saksı için fazlasıyla yeterlidir.

Dört pini vardır: VIN, GND, SCL ve SDA. 2,2 V ile 5,5 V arasında çalışır ve her zaman 0x38 I2C adresinde yanıt verir, bu yüzden bir hatta yalnızca bir tane bulunabilir. Bir kart ondan ölçüm ister, meşgul bayrağı kurulu iken yaklaşık 80 ms bekler, sonra sıcaklığı ve nemi birlikte okur.

Eski AHT10'un yerini alır ve birinin kütüphaneleri genellikle diğeriyle de çalışır.
