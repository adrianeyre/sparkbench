## title

Bir optokuplör seç

## summary

Optokuplör bir sinyali ışıkla geçirir, bu yüzden iki taraf arasında kablo yoktur.

## complete

Düğme çipin içindeki minik bir LED'i yaktı. Işığı diğer taraftaki bir transistörü açtı, o da senin LED'ini yaktı. TLP521, LTV817, 4N25 ve 4N35'in hepsi bunu yapar. 4N25 ve 4N35'in altı pini vardır, bu yüzden çıkış pinlerinin nerede olduğuna bak.

## step:add-chip

Giriş tarafında bir **basmalı düğme** ve 1 kΩ'luk bir direnç hazır. Onların yanına, ortadaki boşluğun üzerine bir **optokuplör** çipi ekle. Herhangi biri olur: TLP521, LTV817, 4N25 ya da 4N35.

## step:add-led

- tarafından çipin çıkışına 1 kΩ'luk bir **direnç** ve yeşil bir **LED** ekle. **Çalıştır**'a bas ve düğmeyi **Basılı tut** ile basılı tut. LED yanar.

## hint:needs-chip

**Parçalar** çekmecesinden optokuplör çipini ortadaki boşluğa sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:needs-led

**Parçalar** çekmecesinden bir LED sürükle.

## hint:led-off-when-pressed

LED sönük. Düğmeyi basılı tut ve LED'in kısa bacağının çipin çıkış pinine bağlandığını kontrol et.

## deeper:isolation

Optokuplörün iki tarafı **yalıtılmıştır**: boşluktan yalnızca ışık geçer. Bu, gürültülü ya da yüksek gerilimli bir tarafın hassas bir tarafa zarar vermesini önler. 4N35, aynı giriş akımı için 4N25'ten daha fazla akım geçirir.
