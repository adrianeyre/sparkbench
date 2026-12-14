## title

TCRT5000 ile siyah çizgiyi fark et

## summary

Bir TCRT5000 yere kızılötesi ışık tutar ve geri yansıyanı izler. Siyah bir çizgi daha az geri gönderir.

## complete

Çizgi algılayıcın çalışıyor. TCRT5000'in yan yana bir kızılötesi LED'i ve bir fototransistörü var. Beyaz zemin çok ışık yansıtır, bu yüzden fototransistör iletir ve LED kapalı kalır. Siyah bir çizgi az yansıtır, fototransistör durur ve NPN transistör LED'i yakar.

## step:add-sensor

**TCRT5000 yansıma sensörü**'nü ekle. A bacağı 220 Ω'luk dirence, K bacağı siyah kablonun yanına gider. C bacağı 10 kΩ'luk yukarı çekme direncine, E bacağı siyah kablonun yanına gider. **Çalıştır**'a bas. Zemin beyaz, bu yüzden LED karanlık kalır.

## step:cross-the-line

Sensörü seç ve **Alttaki yüzey** değerini 5'e, neredeyse siyaha kadar aşağı kaydır. Az ışık yansır ve LED yanar.

## tip:cross-the-line

Sensörü seç, sonra Devre çalışırken **Alttaki yüzey** değerini aşağı kaydır.

## hint:needs-sensor

**Parçalar** çekmecesinden bir **TCRT5000 yansıma sensörü** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:k-not-to-minus

Sensörün K bacağı siyah kabloyla aynı sütunu paylaşmalı.

## hint:e-not-to-minus

Sensörün E bacağı siyah kabloyla aynı sütunu paylaşmalı.

## hint:sensor-not-in-loop

Sensörün bacakları dirençlerle buluşmalı: A, 220 Ω'luk dirence, C ise 10 kΩ'luk olana gider.

## hint:led-dark

LED yanıyor ama zemin beyaz. Sensörün bacaklarını kontrol et.

## hint:led-lit-early

LED yanıyor ama zemin beyaz. Sensörün bacaklarını kontrol et.

## hint:led-lit

LED akımı henüz doğru değil.

## hint:surface-still-white

LED hâlâ karanlık. Sensörü seç ve **Alttaki yüzey** değerini siyaha doğru aşağı kaydır.

## deeper:distance-matters

Sensör, yüzeyden yaklaşık 2 ya da 3 mm uzakta en iyi çalışır. Daha yukarı kaldırırsan, beyaz kağıttan bile daha az ışık döner. Çizgi izleyen robotların sensörleri alçağa, yerin hemen üstüne sabitlemesinin nedeni budur.
