## title

TCS3200 ile renkleri say

## summary

TCS3200 her ışık rengini bir darbe akışına çevirir. Bir kart darbeleri zamanlar ve en güçlü rengin LED’ini yakar.

## complete

Renk sensörün çalışıyor. TCS3200’ün dört renk filtresi var. Kart S2 ve S3 pinleriyle birini seçer ve OUT’un ne kadar süre alçak kaldığını ölçer. Daha kısa darbe, o renkten daha çok var demektir. Kart, en güçlü renk için kırmızı, yeşil ya da mavi LED’i yakar.

## step:add-sensor

**TCS3200 renk sensörü** ekle. S0, S1, S2 ve S3 pinleri kartın **D4**, **D5**, **D6** ve **D7** pinlerine gider. OUT’u **D8**’e gider. VCC’si kartın **5V** pinine, GND’si siyah telin yanına gider.

## step:show-red

**Çalıştır** düğmesine bas. Kart her renk için bir darbe uzunluğu yazdırır. Sonra sensörü seç ve **Renk** için **Olgun domates** ön ayarını seç. Kırmızı LED yanar.

## tip:show-red

**Çalıştır** düğmesine bas, sonra sensörü seç ve **Renk** için **Olgun domates** ön ayarını seç.

## hint:needs-sensor

**TCS3200 renk sensörü**nü **Parçalar** çekmecesinden sürükle.

## hint:short-circuit

- ve − tarafları doğrudan birbirine bağlı. Onları bağlayan kabloyu çıkar.

## hint:vcc-not-to-5v

Sensörün VCC’si, kartın **5V** pini ile aynı sütunda olmalı.

## hint:gnd-not-to-minus

Sensörün GND’si siyah telle aynı sütunda olmalı.

## hint:s0-not-on-d4

Sensörün S0’ı, kartın **D4** pini ile aynı sütunda olmalı.

## hint:s3-not-on-d7

Sensörün S3’ü, kartın **D7** pini ile aynı sütunda olmalı.

## hint:out-not-on-d8

Sensörün OUT’u, kartın **D8** pini ile aynı sütunda olmalı.

## hint:no-reading

Kart hiç renk okuması yazdırmadı. **Çalıştır** düğmesine bas ve sensörden gelen telleri kontrol et.

## hint:red-lit

Kırmızı LED’in akımı henüz doğru değil.

## hint:colour-not-red

Kırmızı LED karanlık. Devre çalışırken sensörü seç ve **Renk** için **Olgun domates** ön ayarını seç.

## deeper:pulse-timing

TCS3200 ışığı kare dalgaya çevirir. Seçilen renkten ne kadar çok ışık varsa dalga o kadar hızlıdır. S0 ve S1 pinleri dalgayı küçülterek bir kartın izleyebilmesini sağlar. Kart OUT’un ne kadar süre alçak kaldığını ölçer: kısa darbe hızlı dalgadır, hızlı dalga da güçlü renktir.
