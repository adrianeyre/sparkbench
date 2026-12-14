## title

Güç transistörlü motor anahtarı

## summary

Güç NPN transistörü, bir motorun ihtiyaç duyduğu akımı taşıyabilir. Bir motoru çalıştırmak için birini kullan.

## complete

Motorun çalışıyor. Taban direncinden geçen küçük bir akım, motordan çok daha büyük bir akımın akmasına izin verir. TIP31C, TIP41C, MJE3055 ya da BD139'un hepsi bu işi yapar. Diyot, motor durduğunda yaptığı ani gerilimi yakalar.

## step:add-transistor

Bir **güç NPN transistörü** ekle. **TIP31C** iyi bir başlangıçtır. **TIP41C**, **MJE3055** ya da **BD139** da olur. Emiteri (E) siyah kabloya gider. Tabanı (B) 470 Ω'luk direncin yanına gider. Kollektörü (C) motorun alt bacağının yanına gider.

## step:add-button

Kırmızı kablodan 470 Ω'luk dirence bir **basmalı düğme** ekle. **Çalıştır**'a bas ve **Basılı tut** ile basılı tut. Motor döner.

## hint:needs-transistor

**Parçalar** çekmecesinden bir güç NPN transistörü sürükle. TIP31C iyi bir seçimdir.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:emitter-not-to-minus

Emiter (E) siyah kabloyla aynı sütunu paylaşmalı, böylece − noktasına bağlanır.

## hint:base-not-to-resistor

Taban (B, orta bacak) 470 Ω'luk dirençle aynı sütunu paylaşmalı.

## hint:collector-not-to-motor

Kollektör (C) motorun alt bacağıyla aynı sütunu paylaşmalı.

## hint:needs-button

**Parçalar** çekmecesinden bir basmalı düğme sürükle.

## hint:motor-current

Motor akımı henüz doğru değil.

## hint:motor-off

Motor çalışmıyor. Düğmeyi **Basılı tut** ile basılı tut. Düğmenin kırmızı kabloyu 470 Ω'luk dirence bağladığını kontrol et.

## deeper:tab

Güç transistörlerinin metal bir tırnağı vardır. Isıyı uzaklaştırır. Bir motor bir amper ya da daha fazlasını çekebilir ve küçük bir TO-92 transistör yanardı. TIP31C 3 A, TIP41C 6 A ve MJE3055 10 A taşır.
