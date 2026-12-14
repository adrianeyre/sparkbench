<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MPU9250**, dokuz eksenli bir hareket algılayıcısıdır: üç eksenli bir ivmeölçer (eğim ve sarsıntı), üç eksenli bir jiroskop (ne kadar hızlı döndüğü) ve üç eksenli bir pusula (aynı paketin içinde bir AK8963), hepsi tek bir çipte.

GY-9250 kartının on pini vardır: VCC, GND, SCL, SDA, EDA, ECL, AD0, INT, NCS ve FSYNC. Regülatörü sayesinde 3 V ile 5 V arasında çalışır. I2C adresi 0x68'de, AD0 yüksekken 0x69'da yanıt verir. Pusula, kart çipin baypasını açtığında (kütüphanelerin yaptığı gibi) 0x0C'de yanıt verir. I2C için NCS yükseğe çekilir.

Dronlar, denge robotları ve eğikken de çalışan pusulalar için uygundur. Arena'daki bir robotta robotun gerçek eğimini, dönüşünü ve yönünü hisseder.
