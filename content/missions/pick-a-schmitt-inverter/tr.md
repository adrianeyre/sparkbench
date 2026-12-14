## title

Bir Schmitt evirici seç

## summary

Herhangi bir Schmitt evirici, bir direnç ve bir kondansatör sabit bir yanıp sönen ışık yapar.

## complete

Schmitt evirici bir saat üretir. Kondansatör, kapı çevrilene kadar direnç üzerinden dolar, sonra kapı geri çevrilene kadar onun üzerinden boşalır. 74HCT14, 74LS14 ve CD40106'nın hepsi bunu yapar.

## step:add-chip

Kapının çıkışında sarı bir **LED** hazır. LED'in yanında, ortadaki boşluğa bir **Schmitt evirici** çipi ekle. Hangisi olursa olur: 74HCT14, 74LS14 ya da CD40106.

## step:add-timing

Kapının çıkışından girişine geri doğru 47 kΩ'luk bir **direnç** ekle. Sonra girişten − tarafına 10 µF'lık bir **kondansatör** ekle, + bacağı girişte olsun. **Çalıştır**'a bas ve LED'in yanıp söndüğünü izle.

## hint:needs-gate

Schmitt evirici çipini **Parçalar** çekmecesinden ortadaki boşluğa sürükle.

## hint:short-circuit

- ve − taraflar doğrudan birleşmiş. Onları birleştiren kabloyu çıkar.

## hint:needs-resistor

**Parçalar** çekmecesinden bir direnç sürükle.

## hint:needs-capacitor

**Parçalar** çekmecesinden bir kondansatör sürükle.

## hint:cap-not-on-input

Kondansatörün + bacağı kapının girişine (pin 1) bağlanmalı.

## hint:cap-minus

Kondansatörün − bacağı − tarafına bağlanmalı.

## hint:keep-running

Yanıp söndüğünü görebilmek için birkaç saniye çalışır halde bırak.

## hint:never-on

LED henüz yanmadı. Hangi yöne baktığını ve çipin güç alıp almadığını kontrol et.

## hint:never-off

LED hep yanık kalıyor. Kondansatör 10 µF'a, direnç 47 kΩ'a ayarlı mı ve direnç çıkışı girişe bağlıyor mu?

## deeper:hysteresis

Her Schmitt kapısının, aralarında bir boşluk olan iki anahtarlama seviyesi vardır. Bu boşluk çıkışın titremesini önler. Bir kapı, bir direnç ve bir kondansatörün temiz bir vuruş yapmasını sağlayan şey budur. Daha büyük değerler daha yavaş yanıp sönme verir.
