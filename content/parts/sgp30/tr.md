<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SGP30**, havanın ne kadar temiz olduğunu söyler. Gazlar dokunduğunda direnci değişen minik bir sıcak plakası vardır. Buradan iki sayı tahmin eder: eCO₂, ppm cinsinden eşdeğer bir karbondioksit düzeyi (dışarıda yaklaşık 400, havasız bir odada 1000'in üstü) ve TVOC, kokular ve çözücüler gibi diğer gazların toplamı, ppb cinsinden.

Dört pini vardır: VIN, GND, SCL ve SDA, 3,3 V ya da 5 V için bir regülatörle. 0x58 I2C adresinde yanıt verir. Sıcak plaka yaklaşık 48 mA çeker, çoğu sensörden çok daha fazla.

Bir kart onu başlattıktan sonra, plaka ısınırken SGP30 ilk 15 saniye boyunca sabit 400 ppm ve 0 ppb okur. Ondan sonra, temiz havanın neye benzediğini takip edebilsin diye saniyede bir okunmalıdır.
