## title

Bir Schmitt NAND seç

## summary

Yalnızca anahtarı açıkken çalışan bir Schmitt NAND yanıp sönücü.

## complete

Anahtar, kapının etkinleştirme girişidir. Açıkken NAND bir evirici gibi davranır ve yanıp sönücü çalışır. Kapalıyken çıkış yüksek kalır ve LED sönük kalır. 74HC132 ve CD4093 ikisi de böyle çalışır.

## step:add-chip

Bir **mandallı anahtar** ve 10 kΩ’luk direnci hazır. Anahtarın yanında, orta boşluğun üzerine bir **Schmitt NAND kapısı** çipi ekle. İkisinden biri olur: 74HC132 ya da CD4093.

## step:add-timing

Kapının çıkışından ikinci girişine 47 kΩ’luk bir **direnç** ekle. O girişten − tarafına, + bacağı girişte olacak şekilde 10 µF’lık bir **kondansatör** ekle. + tarafından çıkışa mavi bir **LED** ile 330 Ω’luk bir **direnç** ekle. Anahtarı seç ve **Anahtar açık**’ı işaretle. **Çalıştır**’a bas.

## hint:needs-gate

Schmitt NAND çipini **Parçalar** çekmecesinden orta boşluğa sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:needs-resistor

Dirençleri **Parçalar** çekmecesinden sürükle.

## hint:needs-capacitor

**Parçalar** çekmecesinden bir kondansatör sürükle.

## hint:needs-led

**Parçalar** çekmecesinden bir LED sürükle.

## hint:keep-running

Yanıp söndüğünü görebilmen için birkaç saniye çalışmasına izin ver.

## hint:never-on

LED yanmadı. **Anahtar açık** işaretli mi ve LED doğru yöne bakıyor mu?

## hint:never-off

LED yanık kalıyor. Direncin ve kondansatörün 47 kΩ ve 10 µF olarak ayarlandığından emin ol.

## deeper:enable

Girişlerinden biri yüksek tutulan bir NAND kapısı, NOT kapısı gibi davranır. O giriş alçakken çıkış yüksekte takılı kalır. Yani ikinci giriş bir **etkinleştirme**dir: saatin çalışmasına izin verir ya da onu durdurur.
