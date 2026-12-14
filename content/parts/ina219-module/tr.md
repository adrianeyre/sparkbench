<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INA219**, akımı ve gerilimi ölçer ve ikisini de I2C üzerinden bir karta gönderir. Akım **VIN+**'dan girer, 0,1 Ω'luk bir şönt direncinden geçer ve **VIN−**'den çıkar. Çip şönt üzerindeki minik gerilimi ölçer ve akımı ondan hesaplar.

VIN−'deki gerilimi de ölçer, bu yüzden gücü de hesaplayabilir. 3,2 A'e ve 26 V'a kadar okur. Lehim köprüleri adresini 0x40, 0x41, 0x44 veya 0x45 yapar.

Bir motorun, LED şeridin ya da güneş panelinin ne çektiğini görmek ve pil izleyicilerinde kullanılır.
