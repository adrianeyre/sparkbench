## title

Dört çubuklu karşılaştırıcı ölçer

## summary

Dörtlü karşılaştırıcı, bir düğme yükseldikçe daha çok LED yakar. Bu işi iki çip yapabilir.

## complete

Ölçerin çalışıyor. Her karşılaştırıcı tek bir soru sorar: düğme benim basamağımın üstünde mi? Üstündeyse çıkışı aşağı çeker ve LED'i yanar. LM339 ya da LM2901 bu işi yapar.

## step:add-comparator

Bir düğme ve beş adet 10 kΩ dirençten oluşan bir merdiven hazır. Bir **dörtlü karşılaştırıcı** ekle. **LM339** iyi bir başlangıç. **LM2901** de olur. Pin 3 kırmızı kabloya, pin 12 siyah kabloya gider. Dört − girişi (pin 4, 6, 8 ve 10) hepsi düğmenin orta bacağının yanına gider. Dört + girişi merdivenin dört basamağına gider.

## step:add-leds

Dört **LED** ekle, her 1 kΩ dirençten kendi karşılaştırıcısının çıkışına bir tane. Her uzun bacak kendi direncine bakar. **Çalıştır**'a bas. Düğme 4,5 V'ta, bu yüzden ilk iki LED yanar. Düğmeyi seç ve daha çok LED yakmak için **Düğme konumu**'nu yukarı kaydır.

## hint:needs-comparator

**Parçalar** çekmecesinden bir dörtlü karşılaştırıcı sürükle. LM339 iyi bir seçim.

## hint:short-circuit

- ve − taraflar doğrudan birleşmiş. Onları birleştiren kabloyu çıkar.

## hint:no-power

Pin 3, kırmızı kabloyla aynı sütunu paylaşmalı. Pin 12, siyah kabloyla aynı sütunu paylaşmalı.

## hint:input-not-on-knob

İlk karşılaştırıcının − girişi olan pin 4, düğmenin orta bacağıyla aynı sütunu paylaşmalı.

## hint:step-wrong

Pin 5 merdivenin ilk basamağında, yaklaşık 1,8 V'ta olmalı. Çipin doğru sütunlarda durduğunu kontrol et.

## hint:needs-four-leds

Dört LED ekle, her karşılaştırıcı çıkışı için bir tane.

## hint:first-not-low

İlk çıkış aşağı çekmeli. LED'in kısa bacağının çıkışta ve düğmenin 4,5 V'ta olduğunu kontrol et.

## hint:second-not-low

İkinci çıkış aşağı çekmeli. LED'in kısa bacağının çıkışta ve düğmenin 4,5 V'ta olduğunu kontrol et.

## hint:third-not-off

Üçüncü çıkış kapalı olmalı, çünkü basamağı 5,4 V'ta, düğmenin üstünde. **Düğme konumu**'nun ortada olduğunu kontrol et.

## deeper:pull-low

Karşılaştırıcı çıkışı yalnızca aşağı çeker. LED'i kırmızı kablodan çıkışa asılıdır, bu yüzden çıkış aşağı çekince LED yanar. Bu, düğme (−) basamağın (+) üstünde olduğunda olur. Merdiven 1,8, 3,6, 5,4 ve 7,2 V'ta basamaklar verir. 4,5 V'ta iki basamak geçilmiş olur.
