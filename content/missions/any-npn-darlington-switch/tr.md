## title

NPN Darlington anahtar

## summary

Bir Darlington transistör, tek kılıfta iki transistör taşır. Birini, bir düğmeyle LED’i açıp kapatmak için kullan.

## complete

Darlington anahtarın çalışıyor. Tek kılıftaki iki transistör çok büyük bir kazanç verir, bu yüzden küçük bir taban akımı LED’i açar. Bir MPSA13, bir TIP122 ya da sade Darlington NPN bu işi yapabilir. Bir Darlington’ın tabanında yaklaşık 1,4 V gerekir ve hiçbir zaman tam açılmaz.

## step:add-darlington

Bir **NPN Darlington transistör** ekle. **MPSA13** iyi bir başlangıçtır. **TIP122** ya da sade **Darlington NPN** de olur. Emiteri (E) siyah tele gider. Tabanı (B) 10 kΩ direncin yanına gider. Kolektörü (C) LED’in kısa bacağının yanına gider.

## step:add-button

Kırmızı telden 10 kΩ dirence bir **basmalı düğme** ekle. **Çalıştır**’a bas ve **Basılı tut** ile basılı tut. LED yanar.

## hint:needs-darlington

**Parçalar** çekmecesinden bir NPN Darlington transistör sürükle.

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

## deeper:gain

Bir Darlington’ın kazancı binlerce katıdır, bu yüzden küçük bir akımla büyük bir yükü açıp kapatabilir. Bedeli gerilimdir: iki taban–emiter düşümü, yaklaşık 1,4 V. TIP122’nin içinde küçük dirençler de vardır, bu yüzden MPSA13’ten daha fazla taban akımı ister. Bu Görev bu yüzden 1 MΩ değil 10 kΩ kullanır. TIP122 5 A taşıyabilir.
