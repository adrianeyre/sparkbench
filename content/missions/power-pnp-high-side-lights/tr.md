## title

Güç PNP ile yüksek taraf ışıkları

## summary

Güç PNP transistörü yükleri + tarafından açıp kapatır. İki LED'i aynı anda yakmak için birini kullan.

## complete

Işıkların çalışıyor. Taban yüksekte tutulur, bu yüzden kapalı başlarlar. Düğme tabanı aşağı çeker ve güç PNP transistörü akımın + tarafından iki LED'e akmasına izin verir. TIP32C, TIP42C ya da BD140'ın hepsi bu işi yapar.

## step:add-pnp

Bir **güç PNP transistörü** ekle. **TIP32C** iyi bir başlangıçtır. **TIP42C** ya da **BD140** da olur. Emiteri (E) kırmızı kabloya gider. Tabanı (B) iki 4,7 kΩ'luk direncin arasına gider. Kollektörü (C) iki 470 Ω'luk direncin buluştuğu yere gider. **Çalıştır**'a bas. LED'ler kapalı kalır.

## step:add-button

Alttaki 4,7 kΩ'luk dirençten siyah kabloya bir **basmalı düğme** ekle. **Çalıştır**'a bas ve **Basılı tut** ile basılı tut. İki LED de yanar.

## hint:needs-pnp

**Parçalar** çekmecesinden bir güç PNP transistörü sürükle. TIP32C iyi bir seçimdir.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:emitter-not-to-plus

PNP'nin emiteri (E) + noktasına gider. Onu kırmızı kablonun sütununa koy.

## hint:base-not-to-divider

Taban (B), iki 4,7 kΩ'luk direncin arasındaki noktayla aynı sütunu paylaşmalı.

## hint:collector-not-to-leds

Kollektör (C), LED'lerin 470 Ω'luk dirençleriyle aynı sütunu paylaşmalı.

## hint:led-on-too-soon

Düğmeye basılmadan LED'ler yanıyor. Bacakları kontrol et: emiter +'ya, taban dirençlere.

## hint:needs-button

**Parçalar** çekmecesinden bir basmalı düğme sürükle.

## hint:led-current

LED akımı henüz doğru değil.

## hint:led-off

LED'ler sönük. Düğmeyi **Basılı tut** ile basılı tut.

## deeper:complementary

Bir güç NPN ve bir güç PNP **tamamlayıcı bir çifttir**: TIP31C ve TIP32C, TIP41C ve TIP42C, BD139 ve BD140. Biri − tarafında, diğeri + tarafında anahtarlar. Bunları birleştirirsen bir devre akımı dışarı itebilir ve geri çekebilir.
