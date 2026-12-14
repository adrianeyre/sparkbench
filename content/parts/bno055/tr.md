<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BNO055**, mutlak yönelim algılayıcısıdır. Diğer dokuz eksenli algılayıcılar gibi bir ivmeölçeri, bir jiroskobu ve bir pusulası vardır, ama ayrıca okumalarını birleştiren küçük bir işlemcisi de vardır. Böylece yönü, yuvarlanmayı ve yunuslamayı hemen derece cinsinden verir; kartta hiç matematik gerekmez.

Kartın dokuz pini vardır: VIN, GND, SDA, SCL, RST, INT, ADR, PS0 ve PS1. Regülatörü sayesinde 3 V ile 5 V arasında çalışır. I2C adresi 0x28'de, ADR yüksekken 0x29'da yanıt verir. Açılması saniyenin yaklaşık üçte ikisi kadar sürer; RST'yi düşük tutmak onu sıfırlar.

Hangi yöne baktığını bilmesi gereken robotlar, kamera gimballeri ve hareket izleyicileri için uygundur. Arena'daki bir robotta, robotun gerçek duruşunu okur.
