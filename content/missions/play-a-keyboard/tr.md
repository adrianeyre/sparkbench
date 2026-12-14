## title

Bir klavye çal

## summary

Bir klavye modülünün sekiz tuşu var. + ile bir tuş pini arasına bir düğme bağla, o tuş notasını çalar.

## complete

Bir düğmeye basmak tuş pinini + ile birleştirir ve modül o notayı çalar. K1 C çalar, K3 E çalar. Her tuşun içindeki zayıf bir direnç, sen basana kadar onu 0 V'ta tutar. Sekiz tuşun hepsini bağla, küçük bir piyanon olur.

## step:add-keyboard

Bir **klavye modülü** ekle. VCC bacağı kırmızı kabloya, GND bacağı siyah kabloya gider. Tuş bacakları şimdilik kendi sütunlarında kalabilir.

## step:add-c-key

Kırmızı kablodan klavyenin **K1** bacağına bir **basmalı düğme** ekle. **Çalıştır**'a bas, sonra düğmeyi seç ve **Basılı tut** kullan. Modül C çalar.

## step:add-e-key

Kırmızı kablodan **K3** bacağına ikinci bir **basmalı düğme** ekle. **Çalıştır**'a bas ve bu düğmeyi basılı tut: modül E çalar.

## hint:needs-keyboard

**Parçalar** çekmecesinden bir **klavye modülü** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:keyboard-power

Modülün VCC bacağı kırmızı kabloyla aynı sütunu paylaşmalı.

## hint:keyboard-ground

Modülün GND bacağı siyah kabloyla aynı sütunu paylaşmalı.

## hint:needs-c-button

**Parçalar** çekmecesinden bir **basmalı düğme** sürükle.

## hint:c-key-low

K1 tuşu hâlâ düşük. Düğmeyi **Basılı tut** ile basılı tut ve + ile K1'i birleştirdiğini kontrol et.

## hint:needs-e-button

**Parçalar** çekmecesinden ikinci bir **basmalı düğme** sürükle.

## hint:e-key-low

K3 tuşu hâlâ düşük. İkinci düğmeyi basılı tut ve + ile K3'ü birleştirdiğini kontrol et.

## deeper:eight-keys

Sekiz tuş C, D, E, F, G, A, B ve tiz C çalar. Modülü seç ve daha tiz ya da daha pes çalmak için **Oktav** değerini değiştir. Aynı anda iki tuşa bas, modül yalnızca tek bir nota çalar; basit bir sentezleyici gibi.
