<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**UV sensörü**, güneş ışığının güneş yanığına yol açan kısmı olan morötesi ışığı ölçer. Bu, VEML6070 çipli küçük bir karttır; küçük penceresine düşen UV ışığını sayar ve sayıyı bir sayı olarak verir. Daha yüksek bir sayı, daha yüksek bir UV indeksi demektir.

Pinleri VIN, GND, SCL, SDA ve ACK'tir. I2C üzerinden 0x38 ve 0x39 adreslerini kullanarak konuşur. Bu kartta pull-up direnci yoktur, bu yüzden SDA ve SCL'nin her biri beslemeye bir direnç ister (genellikle 4,7 kΩ). Karttan gelen bir komutla ayarlanan integrasyon süresi, çipin her okuma için ne kadar sayacağıdır: daha uzun süre daha büyük, daha duyarlı okumalar verir, ama daha yavaş gelir. ACK, bağlamadan bırakabileceğiniz bir uyarı çıkışıdır.

Hava istasyonlarında ve giyilebilir UV ölçerlerde, gölge bulma zamanı geldiğinde uyarmak için kullanılır.
