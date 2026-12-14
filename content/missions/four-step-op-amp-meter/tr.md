## title

Dört basamaklı op-amp ölçer

## summary

Dörtlü bir op-amp, bir düğmeyi direnç merdiveninin dört basamağıyla karşılaştırır ve düğme yükseldikçe daha çok LED yakar.

## complete

Ölçerin çalışıyor. Her op-amp tek bir soru sorar: düğme benim basamağımın üstünde mi? Düğme 4,5 V'ta, ilk iki basamağın üstünde, bu yüzden iki LED yanar. Düğmeyi yukarı çevir, daha fazlası katılır. Bu işi bir LM324 ya da TL074 de yapabilir.

## step:add-op-amp

Bir düğme ve beş adet 10 kΩ'luk dirençten oluşan bir merdiven hazır. **Dörtlü bir op-amp** ekle. **LM324** iyi bir başlangıç. **TL074** de olur. Pin 4 kırmızı kabloya, pin 11 siyah kabloya gider. Dört + girişinin (pin 3, 5, 10 ve 12) hepsi düğmenin orta bacağının yanına gider. Dört − girişi merdivenin dört basamağına gider.

## step:add-leds

Dört **LED** ekle; her biri bir 1 kΩ'luk dirençten siyah kabloya. Her uzun bacak kendi direncine bakar. **Çalıştır**'a bas. Düğme 4,5 V'ta, bu yüzden ilk iki LED yanar. Düğmeyi seç ve daha çok LED yakmak için **Düğme konumu**'nu yukarı kaydır.

## hint:needs-op-amp

**Parçalar** çekmecesinden dörtlü bir op-amp sürükle. LM324 iyi bir seçimdir.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:no-power

Pin 4 kırmızı kabloyla aynı sütunu paylaşmalı. Pin 11 siyah kabloyla aynı sütunu paylaşmalı.

## hint:input-not-on-knob

İlk op-amp'in + girişi olan pin 3, düğmenin orta bacağıyla aynı sütunu paylaşmalı.

## hint:step-wrong

Pin 2, merdivenin ilk basamağında, yaklaşık 1,8 V'ta olmalı. Op-amp'in doğru sütunlarda durduğunu kontrol et.

## hint:needs-four-leds

Dört LED ekle; her op-amp çıkışı için bir tane.

## hint:first-step-low

İlk çıkış yüksek olmalı. Düğmenin 4,5 V'ta, ilk basamağın üstünde olduğunu kontrol et.

## hint:second-step-low

İkinci çıkış yüksek olmalı. Düğmenin 4,5 V'ta, ikinci basamağın üstünde olduğunu kontrol et.

## hint:third-step-high

Üçüncü çıkış düşük olmalı. Basamağı 5,4 V'ta, düğmenin üstünde. **Düğme konumu**'nun ortada olduğunu kontrol et.

## deeper:four-in-one

Dörtlü op-amp, aynı iki besleme bacağını paylaşan, tek çipteki dört op-amp'tir. Burada hiçbirinde geri besleme yok, bu yüzden her biri bir karşılaştırıcıdır. Düğme basamaklarının üstünde olduğunda çıkışları yükselir. Merdiven 9 V'u 1,8 V'luk basamaklara böler, yani basamaklar 1,8, 3,6, 5,4 ve 7,2 V'ta.
