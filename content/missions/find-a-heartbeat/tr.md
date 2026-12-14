## title

Bir kalp atışı bul

## summary

MAX30102, parmak ucuna ışık tutar ve her kalp atışında ışığın azalışını izler. Bir kart atışları sayar.

## complete

Kalp atış ölçerin çalışıyor. Kalp kanı parmağından her ittiğinde kan daha fazla ışık soğurur. MAX30102 ışık okumalarını karta I2C üzerinden gönderir. Kart çukurları bulur, aralarındaki süreyi ölçer ve dakikadaki atışı yazdırır.

## step:add-sensor

Bir **MAX30102 nabız sensörü** ekle. VIN’i kartın **5V** pinine, GND’si siyah telin yanına gider. SDA’sı **A4**’e, SCL’si **A5**’e gider.

## step:put-a-finger-on

**Çalıştır**’a bas ve **Seri monitör**’ü aç. Sensörü seç ve **Parmak sensörde**’yi aç. Birkaç atıştan sonra kart dakikadaki atışı yazdırır.

## tip:put-a-finger-on

**Çalıştır**’a bas, sonra sensörü seç ve **Parmak sensörde**’yi aç.

## hint:needs-sensor

**Parçalar** çekmecesinden bir **MAX30102 nabız sensörü** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:vin-not-to-5v

Sensörün VIN’i, kartın **5V** pini ile aynı sütunda olmalı.

## hint:gnd-not-to-minus

Sensörün GND’si siyah telle aynı sütunda olmalı.

## hint:sda-not-on-a4

Sensörün SDA’sı, kartın **A4** pini ile aynı sütunda olmalı.

## hint:scl-not-on-a5

Sensörün SCL’si, kartın **A5** pini ile aynı sütunda olmalı.

## hint:no-beats

Kart henüz bir atış bulamadı. **Çalıştır**’a bas, **Parmak sensörde**’yi aç ve birkaç saniye bekle.

## deeper:red-and-infrared

MAX30102’de kırmızı bir LED ve kızılötesi bir LED vardır. Oksijen taşıyan kan bunları farklı soğurur. İki okumayı karşılaştırmak, kanın ne kadar oksijen taşıdığını gösterebilir. Bu Görev atışları yalnızca kızılötesi ışıktan sayar.
