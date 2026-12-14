## title

Doğrult ve düzelt

## summary

Bir fonksiyon jeneratörü iki yöne salınır. Bir köprü doğrultucu ve bir kondansatör onu sabit bir gerilime çevirir.

## complete

Köprü jeneratörün salınımını tek yöne akıttı, kondansatör de tümsekler arasındaki boşlukları doldurdu. Geriye yalnızca küçük bir dalgalanma kaldı, bu yüzden LED sabit parlıyor.

## step:add-bridge

Kaynak bir **fonksiyon jeneratörü**. Gerilimi saniyede 50 kez + ve − arasında salınır. Bir **köprü doğrultucu** ekle. İki **~** bacağı kırmızı ve siyah kablolara gider. **+** bacağı dirence gider.

## step:add-led

**LED**'i dirençten köprünün **−** bacağına ekle, uzun bacak direncin yanında olsun. **Çalıştır**'a bas. Yanar ama saniyede 100 kez biraz titrer.

## step:add-capacitor

Köprünün **+** ve **−** bacaklarının arasına bir **elektrolitik kondansatör** ekle. **+** işaretli uzun bacağı köprünün **+** bacağına gider. **Kapasitans** değerini 470 µF yap. **Çalıştır**'a bas. Gerilim artık tümsekler arasında yüksek kalır.

## hint:needs-generator

Kaynak bir fonksiyon jeneratörü olmalı. Olduğu gibi bırak.

## hint:needs-bridge

**Parçalar** çekmecesinden tahtaya bir köprü doğrultucu sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:ac-not-joined

~ işaretli iki bacak salınan gerilimi alır: biri kırmızı kabloya, biri siyah kabloya.

## hint:dc-not-to-resistor

Köprünün + bacağı dirençle aynı sütunu paylaşmalı.

## hint:led-not-in-place

LED dirençten köprünün − bacağına gider: uzun bacak direncin yanında.

## hint:keep-running

**Çalıştır**'ı bir süre çalışır durumda bırak.

## hint:led-dark

LED karanlık kalıyor. Doğru yönde mi?

## hint:needs-capacitor

**Parçalar** çekmecesinden tahtaya bir elektrolitik kondansatör sürükle.

## hint:capacitor-not-in-place

Kondansatör köprünün + ve − bacaklarının arasına gider, + bacağı köprünün + bacağının yanında olur.

## hint:not-smooth

Gerilim tümsekler arasında hâlâ düşük düşüyor. Kondansatör yerinde mi?

## deeper:ripple

Kondansatör olmadan köprünün çıkışı saniyede 100 kez sıfıra düşer. Kondansatör her tepede yük depolar ve boşluklarda geri verir. Daha büyük bir kondansatör daha küçük bir dalgalanma verir. Bir köprü yaklaşık 1,4 V kaybeder, çünkü her seferinde iki diyot iletir.
