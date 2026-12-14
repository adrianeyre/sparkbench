<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**APDS-9960**, küçük bir pakette üç algılayıcıdır. Bir şeyin ne kadar yakın olduğunu söyler (0, uzak, ile 255, çok yakın arasında bir yakınlık sayısı), kırmızı, yeşil, mavi ve açık ışığı okur ve bir elin yukarı, aşağı, sola veya sağa sallanmasını görür. Bir kartla I2C üzerinden 0x39 adresinde konuşur.

İki pencereli koyu dikdörtgen bir paketi olan küçük mor bir kart üzerindedir: biri kızılötesi LED, biri algılayıcılar için. INT pini, bir hareket veya yaklaşan bir el gibi bir şey olduğunda düşük olur. Yalnızca 3,3 V ile çalışır: VCC'ye 5 V vermek ona zarar verir.

Dokunmasız anahtarlar, elinizi sallayarak açtığınız lambalar ve kulağınıza tutunca ekranı kapatan telefonlar için uygundur.
