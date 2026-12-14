<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GP2Y0A21**, kızılötesi bir mesafe sensörüdür. Bir pencere kızılötesi ışın yollar; diğeri yansıyan noktanın nereye düştüğünü görür ve açı, nesnenin ne kadar uzakta olduğunu söyler. Bunu Vo üzerinde bir gerilime çevirir: 80 cm'de yaklaşık 0,4 V, 10 cm'de yaklaşık 2,3 V'a yükselir ve 7 cm'de yaklaşık 3,1 V'luk tepe değerine ulaşır.

Eğri düz bir çizgi değildir: gerilim kabaca mesafenin tersini izler, bu yüzden bir kart onu bir formül ya da tabloyla santimetreye geri çevirir. Ölçüm aralığı 10 ile 80 cm'dir. Yaklaşık 7 cm'den yakında gerilim yeniden düşer, bu yüzden çok yakın bir nesne daha uzakmış gibi okunur. Nesneleri bu aralığın dışında tut ya da sensörü robotunun kenarından biraz geriye monte et.

Üç pini vardır: Vo, GND ve VCC; yaklaşık 5 V ile çalışır. Vo'yu analogRead ile oku. Robotların engel algılaması, duvar takibi ve otomatik musluklar için uygundur.
