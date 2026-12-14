<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Bu **QMC5883L tarzı pusula**, üç eksenli bir manyetometredir. Dünya'nın manyetik alanını ölçer ve yatay iki bileşenden bir kart modülün hangi yöne baktığını, yani yönünü hesaplayabilir: 0°'den (kuzey) başlayıp 90°'den (doğu) devam eder.

Beş pinli bir başlığı olan küçük bir kart üzerindedir: VCC, GND, SCL, SDA ve DRDY. 0x0D I2C adresinde yanıt verir, kendi regülatörü ve pull-up dirençleri vardır, bu yüzden 3,3 V ya da 5 V ile çalışır; taze bir okuma hazır olduğunda DRDY yükselir. Eski kartlarda 0x1E adresinde yanıt veren, farklı bir yazmaç haritasına sahip HMC5883L bulunur; bugün satılan modüllerin çoğunda QMC5883L vardır.

Yatay tut ve X okunu yönünü öğrenmek istediğin tarafa çevir. Yakındaki motorlar, mıknatıslar ve çelik onu şaşırtır. Robot yönü, dijital pusulalar ve kuzeyi bulmak için uygundur.
