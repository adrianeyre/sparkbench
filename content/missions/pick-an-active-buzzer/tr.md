## title

Bir aktif buzzer seç

## summary

Aktif buzzer kendi notasını çalar. Güç ver, öter. 3 V'luk ve 12 V'luk olanlar aynı şekilde çalışır.

## complete

Düğmeyi basılı tuttuğun sürece buzzer'ın ötüyor. Aktif buzzer'ın içinde minik bir osilatör vardır, bu yüzden ihtiyacı olan tek şey düz doğru akımdır. 3 V ve 12 V sürümleri sevdikleri gerilimde farklıdır, ve 12 V'luk olan aynı gerilimde daha az akım çeker. Pilinle uyan olanı sen seçersin.

## step:add-buzzer

Bir **aktif buzzer** ekle. **3 V aktif buzzer** iyi bir başlangıç. Sade olan ya da **12 V aktif buzzer** da olur. − bacağı siyah kablonun yanına gider. + bacağını şimdilik kendi sütununda bırak.

## step:add-button

Kırmızı kablodan buzzer'ın + bacağına bir **basmalı düğme** ekle. **Çalıştır**'a bas, sonra düğmeyi seç ve **Basılı tut**'u kullan.

## hint:needs-buzzer

**Parçalar** çekmecesinden bir **aktif buzzer** sürükle.

## hint:short-circuit

- ve − taraflar doğrudan birleşmiş. Onları birleştiren kabloyu çıkar.

## hint:buzzer-minus-not-to-minus

Buzzer'ın − bacağı siyah kabloyla aynı sütunu paylaşmalı.

## hint:needs-button

**Parçalar** çekmecesinden bir **basmalı düğme** sürükle.

## hint:button-not-in-chain

Düğme kırmızı kabloyla buzzer'ın + bacağı arasına girer. Düğmenin bir bacağı her biriyle aynı sütunu paylaşır.

## hint:buzzer-current

Buzzer henüz doğru akımı almıyor.

## hint:buzzer-quiet

Akım geçmiyor. Düğmeyi **Basılı tut** ile basılı tut.

## deeper:why-active

Osilatör içinde olduğu için aktif denir. Sade aktif buzzer yaklaşık 2,3 kHz'te öter. Kendi geriliminde sabit bir akım çeker. Örneğin içinde yaklaşık 80 Ω olan 3 V'luk bir buzzer şunu çeker:

$$ I = 3 V / 80 Ω ≈ 38 mA $$

Pasif buzzer'ın osilatörü yoktur, bu yüzden DC yalnızca bir tık sesi verir.
