## title

Bir ESP32-S3 ile düğme okuması gönder

## summary

ESP32-S3 tarzı bir kart Wi-Fi'ye katılabilir. Bir düğmeyi IO4 pinine bağla, kart da okumasını sahte bir sunucuya göndersin.

## complete

Kartın sahte Wi-Fi'ye katıldı ve düğmenin okumasını gönderdi. Düğme bir gerilim bölücüdür: orta bacağı 0 V ile 3,3 V arasında bir gerilim verir ve kartın ADC'si bunu bir sayıya çevirir. Bir POST başarılı olunca kartın üzerindeki RGB LED yeşil yanar. Tarayıcından hiçbir şey dışarı çıkmaz.

## step:add-knob

**ESP32-S3 tarzı kart** programı yüklenmiş olarak Tezgâh'ta duruyor. Bir **potansiyometre** (bir düğme) ekle. Bir dış bacağı kartın **3V3** pinine, diğeri **GND** pinine gider. Orta bacağı **IO4** pinine gider. Nerede olduğunu görmek için **İpucu**'na bas.

## step:run

**Çalıştır**'a bas ve **Ağ monitörü**'nü aç. Birkaç saniye bekle. Her POST düğmenin okumasını taşır.

## tip:run

**Çalıştır**'a bas, sonra **Ağ monitörü**'nü aç ve birkaç saniye bekle.

## hint:needs-knob

**Parçalar** çekmecesinden bir **potansiyometre** sürükle.

## hint:knob-not-on-io4

Düğmenin orta bacağı kartın **IO4** piniyle aynı sütunu paylaşmalı.

## hint:knob-not-on-3v3

Düğmenin bir dış bacağı kartın **3V3** piniyle aynı sütunu paylaşmalı.

## hint:knob-not-on-gnd

Diğer dış bacak kartın **GND** piniyle aynı sütunu paylaşmalı.

## hint:no-post

**Çalıştır**'a bas ve birkaç saniye bekle. Kartın önce Wi-Fi'ye katılması gerekir.

## deeper:adc-reading

ESP32-S3'ün 12 bitlik bir ADC'si vardır, yani 0'dan 4095'e kadar okur. Düğme ortadayken IO4 yaklaşık 1,65 V'tadır, bu yüzden okuma 4095'in kabaca yarısıdır. Düğmeyi çevir, bir sonraki POST yeni bir sayı gösterir.
