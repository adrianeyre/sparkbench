<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**JSN-SR04T**, su geçirmez bir ultrasonik mesafe algılayıcısıdır. 2.5 m'lik bir kablo üzerindeki kapalı bir dönüştürücü bir ses patlaması gönderir ve aynı dönüştürücüyle yankısını dinler; bir kontrol kartı da süreyi ölçer. HC-SR04 ile aynı pinleri kullanır: **Trig** üzerindeki 10 µs'lik bir darbe ölçümü başlatır ve **Echo** sesin gidiş-dönüşü boyunca yüksek kalır.

Kontrol kartının dört pini vardır: 5V, Trig, Echo ve GND; 3 V ile 5.5 V arasında çalışır. Yaklaşık **25 cm'den 4.5 m'ye** kadar ölçer. 25 cm'den yakında dönüştürücü kendi patlamasından hâlâ titreşmektedir, bu yüzden yankıyı duyamaz: bu onun kör bölgesidir.

Su deposu seviyeleri, araba park algılayıcıları ve dış mekân robotları için uygundur. Arena'daki bir robotta öndeki gerçek mesafeyi ölçer.
