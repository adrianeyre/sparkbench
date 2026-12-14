## title

Bir dedektör modülü seç

## summary

Bir alev, çizgi, kızılötesi engel ya da reed modülü bir şey algıladığında OUT pinini aşağı çeker. Onunla bir LED yak.

## complete

Dedektörün çalışıyor. Modül hiçbir şey algılamadığı sürece OUT’u yüksek tutar, bu yüzden LED’in akımı yoktur. Bir şey algıladığında OUT’u aşağı çeker. Böylece akım kırmızı telden dirençten ve LED’den geçerek modüle akar. Bir alev sensörü modülü, bir çizgi izleme sensörü, bir kızılötesi engel sensörü ve bir reed anahtar modülü hep böyle çalışır. Gaz, ısı, su, ışık ve dokunma modülleri tersine çalışır.

## step:add-module

Bir **dedektör modülü** ekle. **Alev sensörü modülü** iyi bir seçimdir. Bir **Çizgi izleme sensörü**, bir **IR engel sensörü** ya da bir **Reed anahtar modülü** de aynı şekilde çalışır. VCC’si kırmızı telin yanına, GND’si siyah telin yanına, OUT’u LED’in kısa bacağının yanına gider. **Çalıştır**’a bas. Hiçbir şey algılamaz, bu yüzden LED karanlık kalır.

## step:sense-something

Modülü seç ve **Engel uzaklığı**’nı 10 cm’ye indir; sanki yakında bir alev var. Modül OUT’u aşağı çeker ve LED yanar.

## tip:sense-something

Modülü seç, sonra devre çalışırken uyaranını değiştir. Bir alev sensörü için **Engel uzaklığı**’nı aşağı kaydır.

## hint:needs-module

**Parçalar** çekmecesinden bir **dedektör modülü** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:vcc-not-to-plus

Modülün VCC’si kırmızı telle aynı sütunda olmalı.

## hint:gnd-not-to-minus

Modülün GND’si siyah telle aynı sütunda olmalı.

## hint:out-not-to-led

Modülün OUT’u LED’in kısa bacağıyla aynı sütunda olmalı.

## hint:led-dark

LED yanıyor ama modül hiçbir şey algılamıyor. LED’in kısa bacağının siyah telde değil OUT’ta olduğunu kontrol et.

## hint:led-lit-early

LED yanıyor ama modül hiçbir şey algılamıyor. LED’in kısa bacağının siyah telde değil OUT’ta olduğunu kontrol et.

## hint:led-lit

LED akımı henüz doğru değil.

## hint:senses-nothing

LED hâlâ karanlık. Modülü seç ve **Engel uzaklığı**’nı 10 cm’ye indir.

## deeper:open-collector-style

Her modülde OUT’u yüksek tutan küçük bir direnç ve bir şey algıladığında OUT’u toprağa bağlayan bir anahtar vardır. LED kırmızı tel ile OUT arasında durur, bu yüzden yalnızca anahtar OUT’u aşağı çektiğinde yanar. Gaz, ısı, su, ışık ve dokunma modülleri tersini yapar. Dinlenirken OUT’u düşük tutar, bir şey algılayınca yukarı iter. Onlar için LED, OUT ile siyah tel arasına gider.
