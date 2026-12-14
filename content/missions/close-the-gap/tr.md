## title

Boşluğu kapat

## summary

Sıfır ohm köprü, direnci olmayan bir dirençtir. Derli toplu bir atlama teli gibidir.

## complete

Köprü direnci LED'e bağladı ve üzerinde neredeyse hiç gerilim kaybolmadı. Sıfır ohm köprü, direnç gibi görünen bir atlama telidir. Yapımcılar onu başka bir izin üzerinden geçmek ya da sonradan kesebilecekleri bir bağlantı kurmak için kullanır.

## step:add-resistor

Kırmızı kablodan boş bir sütuna **direnç** ekle. Onu seç ve **Direnç** değerini 470 Ω yap.

## step:add-link

LED tahtada ama onunla direnç arasında bir boşluk var. Boşluğun üzerine bir **sıfır ohm köprü** ekle. Bir bacağı direncin boştaki sütununa gider. Diğeri LED'in uzun bacak sütununa gider. **Çalıştır**'a bas. LED yanar.

## hint:needs-resistor

**Parçalar** çekmecesinden tahtaya bir direnç sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:resistor-not-fed

Direncin bir ucu kırmızı kabloyla aynı sütunu paylaşmalı.

## hint:needs-link

**Parçalar** çekmecesinden tahtaya bir **sıfır ohm köprü** sürükle.

## hint:link-not-in-place

Köprü, direncin boştaki sütununu LED'in uzun bacak sütununa bağlamalı.

## hint:led-current

LED akımı henüz doğru değil.

## hint:led-dark

LED karanlık. Köprü hem dirence hem LED'e ulaşıyor mu?

## hint:link-drop

Köprü neredeyse hiç gerilim harcamamalı. Yolda başka bir şey mi var?

## deeper:zero-ohm

Sıfır ohm köprü tam sıfır değildir. Yaklaşık 0,01 Ω direnci vardır. 15 mA'de bu 0,15 mV eder, önemsenmeyecek kadar küçük. Bozulmadan önce yaklaşık 2 A taşıyabilir.
