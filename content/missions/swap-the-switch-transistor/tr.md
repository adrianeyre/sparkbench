## title

Anahtar transistörünü değiştir

## summary

Birçok küçük NPN transistör aynı işi yapar. Bir düğmeyle LED’i açıp kapatmak için herhangi birini kullan.

## complete

LED’in yanıyor. BC337, BC548, BC549, BC550, 2N4401, S8050, 2N5551 ya da MPSA42’nin hepsi bu işi yapabilir. Kazançta, taşıdıkları akımda ve dayandıkları gerilimde farklıdırlar. Küçük bir LED anahtarı için hangisi olsa çalışır.

## step:add-transistor

Küçük bir **NPN transistör** ekle. **BC337** iyi bir başlangıçtır. **BC548**, **BC549**, **BC550**, **2N4401**, **S8050**, **2N5551** ya da **MPSA42** de olur. Emiteri (E) siyah tele gider. Tabanı (B) 10 kΩ direncin yanına gider. Kolektörü (C) LED’in kısa bacağının yanına gider.

## step:add-button

Kırmızı telden 10 kΩ dirence bir **basmalı düğme** ekle. **Çalıştır**’a bas ve **Basılı tut** ile basılı tut. LED yanar.

## hint:needs-transistor

**Parçalar** çekmecesinden küçük bir NPN transistör sürükle. BC337 iyi bir seçimdir.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:emitter-not-to-minus

Emiter (E), siyah telle aynı sütunda olmalı, böylece − ile birleşir.

## hint:base-not-to-resistor

Taban (B, ortadaki bacak), 10 kΩ dirençle aynı sütunda olmalı.

## hint:collector-not-to-led

Kolektör (C), LED’in kısa bacağıyla aynı sütunda olmalı.

## hint:needs-button

**Parçalar** çekmecesinden bir basmalı düğme sürükle.

## hint:led-current

LED akımı henüz doğru değil.

## hint:led-off

LED kapalı. Düğmeyi **Basılı tut** ile basılı tut. Düğmenin kırmızı teli 10 kΩ dirence bağladığını kontrol et.

## deeper:lookalikes

Bu transistörler birbirine benzer ve hepsi aynı üç bacağı kullanır: E, B ve C. Numaraları farkları gösterir. BC337 800 mA’e kadar taşır. 2N5551 ve MPSA42 çok daha yüksek bir gerilime, 100 V’un üzerine dayanır. 2N4401 ve S8050 iyi birer çok amaçlı transistördür. Bunların hiçbiri tek bir küçük LED için önemli değil, bu yüzden hangisi olsa olur.
