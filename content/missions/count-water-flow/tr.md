## title

Su akışını say

## summary

Bir su akış sensörünün küçük çarkı her dönüşte bir darbe üretir. Bir kart, akışı bulmak için darbeleri sayar.

## complete

Akış ölçerin çalışıyor. Su, YF-S201'in içindeki bir çarkı döndürür ve içindeki bir sensör her dönüşte bir darbe üretir. Kart, darbeleri 2. pindeki bir kesmeyle sayar. Dakikada her litre için saniyede 7,5 darbe üretir, bu yüzden kart akışı yazdırmak için böler.

## step:add-led

**Su akış sensörü (YF-S201)** zaten Tezgâh'ta, karta bağlı: OUT, **D2**'ye. Akan suyu göstermek için kırmızı bir **LED** ve 220 Ω'luk bir direnç ekle. Direnç kartın **D13** pininden LED'in uzun bacağına gider. Kısa bacak siyah kablonun yanına gider.

## step:turn-on-the-tap

**Çalıştır**'a bas ve **Seri monitör**'ü aç. Sensörü seç ve **Su akışı**'nı 6 L/dk'ya yükselt. Kart akışı yazdırır ve su akarken LED yanar.

## tip:turn-on-the-tap

**Çalıştır**'a bas, sonra sensörü seç ve **Su akışı**'nı yükselt.

## hint:needs-led

**Parçalar** çekmecesinden bir **LED** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:out-not-on-d2

Sensörün OUT kablosu kartın **D2** pinine ulaşmalı. Zaten bağlı: onu oynatma.

## hint:led-not-on-d13

Direnç ve LED, kartın **D13** pininden siyah kabloya bir zincir oluşturmalı. LED'in uzun bacağı dirence bakar.

## hint:no-flow

Kart henüz 6 L/dk saymadı. **Çalıştır**'a bas ve birkaç saniye bekle.

## hint:led-lit

LED akımı henüz doğru değil.

## hint:tap-closed

LED karanlık. Sensörü seç ve Devre çalışırken **Su akışı**'nı yükselt.

## deeper:hall-wheel

Sensörün içindeki çarkın üzerinde bir mıknatıs durur. Bir Hall etkili yonga onun her dönüşte bir kez geçtiğini hisseder ve bir darbe üretir. Darbe saymak bir kesmenin işidir: kart yaptığı işi bir an durdurup bir tane ekler.
