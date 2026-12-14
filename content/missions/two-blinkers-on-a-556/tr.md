## title

556 üzerinde iki yanıp sönen

## summary

Bir 556, iki 555 zamanlayıcı barındırır. Bu işi iki çip yapabilir ve her yarı kendi LED'ini yakıp söndürür.

## complete

İki yarı da yanıp sönüyor. Gücü paylaşırlar ama her birinin kendi dirençleri ve kondansatörü vardır, bu yüzden her biri kendi süresini tutar. Bu işi bir 556 ya da ICM7556 yapabilir.

## step:add-chip

İki direnç takımı hazır, her zamanlayıcı için bir tane. **Çift zamanlayıcı** ekle. **556** iyi bir başlangıç. **ICM7556** de olur. Pin 14 kırmızı kabloya, pin 7 siyah kabloya gider. Pin 4 ve 10 da kırmızı kabloya gider. Birinci zamanlayıcı pin 1, 2, 5 ve 6'yı kullanır. İkinci zamanlayıcı pin 8, 9, 12 ve 13'ü kullanır.

## step:add-capacitors

Her uzun direncin ucuna birer tane olmak üzere siyah kabloya iki **kondansatör** ekle. Her + bacağı kendi direncinin yanına gelir. Her birini seç ve **Kapasitans** değerini 22 µF yap. İki **LED**'i de ekle; her 470 Ω'luk dirençten siyah kabloya. **Çalıştır**'a bas ve ikisinin de yanıp söndüğünü izle.

## hint:needs-chip

**Parçalar** çekmecesinden bir çift zamanlayıcı sürükle. 556 iyi bir seçimdir.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:no-power

Pin 14 kırmızı kabloyla aynı sütunu paylaşmalı.

## hint:no-ground

Pin 7 siyah kabloyla aynı sütunu paylaşmalı.

## hint:first-timer-wrong

Birinci zamanlayıcının boşaltma pini olan pin 1, 1 kΩ'luk dirençle aynı sütunu paylaşmalı.

## hint:needs-two-capacitors

İki kondansatör ekle, her zamanlayıcı için bir tane.

## hint:needs-two-leds

İki LED ekle, her zamanlayıcı için bir tane.

## hint:first-cap-plus

Bir kondansatörün + bacağı, 22 kΩ'luk direncin ucuna, birinci zamanlayıcının eşik pinine (pin 2) katılmalı.

## hint:second-cap-plus

Bir kondansatörün + bacağı, 47 kΩ'luk direncin ucuna, ikinci zamanlayıcının eşik pinine (pin 12) katılmalı.

## hint:keep-running

LED'lerin yanıp söndüğünü görebilmek için birkaç saniye çalışır halde tut.

## hint:never-on

LED yanmadı. Uzun bacağının direncin yanında olduğunu kontrol et.

## hint:never-off

LED hep yanık kalıyor. Kondansatörlerin 22 µF'a ayarlı olduğunu kontrol et.

## deeper:two-halves

Bir 556, ortak güçle tek bir çipte iki 555 zamanlayıcıdır. Birincide 22 kΩ'luk bir direnç var, bu yüzden 47 kΩ'luk dirençli ikincinin yaklaşık iki katı hızlı yanıp söner. ICM7556, aynı bacaklara sahip düşük güçlü CMOS sürümüdür.
