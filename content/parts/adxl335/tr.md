<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADXL335**, analog çıkışlı üç eksenli bir ivmeölçerdir. X, Y ve Z'nin her biri bir voltajdır: o eksende çekme yoksa **1.65 V**, her **g için 0.33 V daha fazla** (±3 g'ye kadar). Düz yatarken Z yerçekimini hisseder (1 g, yani yaklaşık 1.98 V), X ve Y ise 1.65 V okur.

GY-61 kartının beş pini vardır: VCC, X, Y, Z ve GND. Regülatörü sayesinde 3 V ile 5 V arasında çalışır. Bir kart her ekseni `analogRead` ile okur, bu yüzden kütüphane gerekmez. Her çıkışın arkasında çipin kendi 32 kΩ direnci vardır.

Eğim ölçerler, sarsıntı algılayıcıları ve basit oyun kumandaları için uygundur. Arena'daki bir robotta, robot eğildikçe yerçekimini hisseder.
