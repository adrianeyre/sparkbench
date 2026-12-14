## title

PNP Darlington anahtarı

## summary

PNP Darlington, + tarafında anahtarlama yapar. Beyzini aşağı çek, büyük bir akım akar.

## complete

Darlington anahtarın çalışıyor. Beyz yüksek tutuluyor, bu yüzden LED kapalı başlar. Düğme beyzi aşağı çeker ve Darlington’un devasa kazancı LED’den yaklaşık 15 mA akmasını sağlar. TIP127 ya da sade Darlington PNP bu işi yapardı.

## step:add-darlington

**PNP Darlington transistör** ekle. **TIP127** iyi bir başlangıç. Sade **Darlington PNP** de olur. Emiteri (E) kırmızı tele gider. Beyzi (B) iki 10 kΩ’luk direncin arasına gider. Kolektörü (C) LED’in direncinin yanına gider. **Çalıştır** düğmesine bas. LED kapalı kalır.

## step:add-button

Alttaki 10 kΩ’luk dirençten siyah tele bir **basmalı düğme** ekle. **Çalıştır** düğmesine bas ve onu **Basılı tut** ile basılı tut. Beyz aşağı çekilir ve LED yanar.

## hint:needs-darlington

Bir PNP Darlington transistörü **Parçalar** çekmecesinden sürükle.

## hint:short-circuit

- ve − tarafları doğrudan birbirine bağlı. Onları bağlayan kabloyu çıkar.

## hint:emitter-not-to-plus

PNP’nin emiteri (E) + ucuna gider. Onu kırmızı telin sütununa koy.

## hint:base-not-to-divider

Beyz (B), iki 10 kΩ’luk direncin arasındaki noktayla aynı sütunda olmalı.

## hint:collector-not-to-led

Kolektör (C), LED’in direnciyle aynı sütunda olmalı.

## hint:led-on-too-soon

LED, düğmeye basılmadan önce yanıyor. Bacakları kontrol et: emiter +’ya, beyz iki direncin arasına.

## hint:needs-button

Bir basmalı düğmeyi **Parçalar** çekmecesinden sürükle.

## hint:led-current

LED akımı henüz doğru değil.

## hint:led-off

LED kapalı. Düğmeyi **Basılı tut** ile basılı tut.

## deeper:mirror

PNP Darlington, NPN olanın aynadaki yansımasıdır: TIP127, TIP122 ile eşleşir. İkisi de 5 A’e kadar taşır ve ikisinin de açılması için emiter ile beyz arasında yaklaşık 1,4 V gerekir.
