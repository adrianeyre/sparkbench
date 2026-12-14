## title

PNP anahtarını değiştir

## summary

Bir PNP transistör + tarafında anahtarlama yapar. Birçok küçük PNP transistör aynı işi yapar.

## complete

PNP anahtarın çalışıyor. Beyz yüksek başlar, bu yüzden LED kapalıdır. Düğme beyzi aşağı çeker, akım beyzden dışarı akar ve LED yanar. Bu işi BC557, BC558, BC327, 2N2907, 2N4403, S8550 ya da 2N5401'in hepsi yapabilir.

## step:add-pnp

Küçük bir **PNP transistör** ekle. **BC557** iyi bir başlangıç. **BC558**, **BC327**, **2N2907**, **2N4403**, **S8550** ya da **2N5401** de olur. Emetörü (E) kırmızı kabloya gider. Beyzi (B) iki 10 kΩ'luk direncin arasına gider. Kolektörü (C) LED'in direncinin yanına gider. **Çalıştır**'a bas. LED kapalı kalır.

## step:add-button

Alttaki 10 kΩ'luk dirençten siyah kabloya bir **basmalı düğme** ekle. **Çalıştır**'a bas ve **Basılı tut** ile basılı tut. Beyz aşağı çekilir ve LED yanar.

## hint:needs-pnp

**Parçalar** çekmecesinden küçük bir PNP transistör sürükle. BC557 iyi bir seçimdir.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:emitter-not-to-plus

Bir PNP'nin emetörü (E) +'ya gider. Onu kırmızı kablonun sütununa koy.

## hint:base-not-to-divider

Beyz (B), iki 10 kΩ'luk direncin arasındaki noktayla aynı sütunu paylaşmalı.

## hint:collector-not-to-led

Kolektör (C), LED'in direnciyle aynı sütunu paylaşmalı.

## hint:led-on-too-soon

Düğmeye basılmadan LED yanıyor. PNP'nin bacaklarını kontrol et: emetör +'ya, beyz dirençlere.

## hint:needs-button

**Parçalar** çekmecesinden bir basmalı düğme sürükle.

## hint:led-current

LED akımı henüz doğru değil.

## hint:led-off

LED kapalı. Düğmeyi **Basılı tut** ile basılı tut.

## deeper:pairs

Birçok PNP transistörün aynı boyutta ve aynı kazançta bir NPN eşi vardır. BC557, BC547 ile; BC327, BC337 ile; 2N2907 ise 2N2222 ile eşleşir. Bir çift, iten ve çeken devreler kurmanı sağlar.
