## title

Bir ses modülünü çal

## summary

Bir ses modülü, gücü olduğunda kendi kendine çalar. Bir müzik kutusu, bir siren ya da bir zil için yalnızca bir besleme ve bir anahtar yeter.

## complete

Modül, anahtar açıkken çalar. Bu modüllerde melodi ya da ses hazır gömülüdür. VCC onlara güç verir, GND döngüyü tamamlar, anahtar da onları açıp kapatır. Yerine bir siren, bir saat çanı ya da bir telefon zili koy; Devre aynı kalır.

## step:add-module

Bir **ses modülü** ekle. **Müzik kutusu modülü** iyi bir başlangıçtır. Bir **ton modülü**, bir **siren modülü**, bir **elektrikli zil**, bir **telefon zili** ya da bir **saat çanı modülü** de olur. GND bacağı siyah kablonun yanına gelsin. VCC bacağını şimdilik kendi sütununda bırak.

## step:add-switch

Kırmızı kablodan modülün VCC bacağına bir **mandallı anahtar** ekle. **Çalıştır**’a bas. Anahtarı seç ve **aç**. Modül çalmaya başlar.

## hint:needs-module

**Parçalar** çekmecesinden bir **ses modülü**, örneğin bir müzik kutusu modülü, sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:module-ground

Modülün GND bacağı siyah kabloyla aynı sütunda olmalı.

## hint:needs-switch

**Parçalar** çekmecesinden bir **mandallı anahtar** sürükle.

## hint:switch-not-in-chain

Anahtar, kırmızı kablo ile modülün VCC bacağı arasına girer. Anahtarın bir bacağı her biriyle aynı sütunu paylaşır.

## hint:module-current

Modül henüz doğru akımı almıyor.

## hint:module-silent

Hiç akım akmıyor. Anahtarı seç ve **aç**.

## deeper:inside-the-module

Her modül, kendi çipi olan minik bir karttır. Gücü olduğu sürece aynı sesi çalar. İçeride dirence benzeyen bir yük sabit bir akım çeker. 5 V’ta 250 Ω’luk yüklü bir modül yaklaşık şunu çeker:

$$ I = 5 V / 250 Ω = 20 mA $$

Yani ihtiyacı olan tek şey bir anahtar ve küçük bir pildir.
