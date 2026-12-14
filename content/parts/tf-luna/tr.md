<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TF-Luna**, küçük bir lidardır: görünmez kızılötesi ışık darbeleri gönderir ve geri dönüşlerinin süresini ölçerek **0.2 ile 8 m** arasındaki mesafeyi saniyede 100 kez ölçer. Ayrıca yansımanın ne kadar güçlü olduğunu ve kendi sıcaklığını da bildirir.

Altı yollu kablosunda 5V, RXD/SDA, TXD/SCL, GND, CONFIG ve MUX vardır. 3.7 V ile 5.2 V arasında çalışır, ama sinyal hatları 3.3 V'tur. CONFIG açık bırakılınca TXD üzerinden 115200 baud'da 9 baytlık bir çerçeve gönderir (0x59 0x59 ile başlar). CONFIG GND'ye bağlıyken bunun yerine 0x10 adresinde bir I2C cihazı olur; kendine ait pull-up'ları yoktur, bu yüzden veri yolunun bunlara ihtiyacı vardır.

Park algılayıcıları, yüksekliğini koruyan dronlar ve bir odanın haritasını çıkaran robotlar için uygundur. Arena'daki bir robotta öndeki gerçek mesafeyi ölçer.
