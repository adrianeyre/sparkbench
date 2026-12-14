## title

Bir hareket sensörü seç

## summary

Bir PIR ya da bir mini PIR modülü, yakında sıcak bir şey hareket edince çıkışını yükseltir. Onunla bir LED yak.

## complete

Hareket ışığın çalışıyor. Hiçbir şey hareket etmediğinde modülün OUT pini düşük kalır. Biri menzile girdiğinde OUT yükselir ve LED yanar. PIR, hareket eden vücut ısısını algılar.

## step:add-module

Bir **hareket sensörü** modülü ekle. **PIR hareket sensörü** ya da **Mini PIR sensör** olur. VCC'si kırmızı kablonun yanına, GND'si siyah kablonun yanına, OUT'u ise 330 Ω'luk direncin yanına gelir. **Çalıştır**'a bas. Yakında kimse yok, bu yüzden LED karanlık kalır.

## step:someone-comes

Modülü seç ve **Engel uzaklığı**'nı 100 cm'ye indir; sanki biri yürüyerek yaklaşmış gibi. LED yanar.

## tip:someone-comes

Modülü seç, sonra Devre çalışırken **Engel uzaklığı**'nı aşağı kaydır.

## hint:needs-module

**Parçalar** çekmecesinden bir **hareket sensörü** modülü sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:vcc-not-to-plus

Modülün VCC'si kırmızı kabloyla aynı sütunu paylaşmalı.

## hint:gnd-not-to-minus

Modülün GND'si siyah kabloyla aynı sütunu paylaşmalı.

## hint:out-not-to-led

Modülün OUT'u 330 Ω dirençle aynı sütunu paylaşmalı.

## hint:led-dark

LED yanıyor ama yakında kimse yok. OUT'un kırmızı kabloya bağlı olmadığını kontrol et.

## hint:led-lit-early

LED yanıyor ama yakında kimse yok. OUT'un kırmızı kabloya bağlı olmadığını kontrol et.

## hint:led-lit

LED akımı henüz doğru değil.

## hint:nobody-near

LED hâlâ karanlık. Modülü seç ve **Engel uzaklığı**'nı 100 cm'ye indir.

## deeper:three-kinds

PIR (pasif kızılötesi) sensörü, görüş alanında hareket eden sıcak bir cismi kollar. Mini PIR aynı şeyi daha küçük bir kasada yapar. RCWL-0516 radar modülü farklıdır: radyo dalgaları yollar ve geri yansıyanda hareketi dinler. Bu yüzden ince duvarların ve plastiğin ardını görür; bir PIR bunu yapamaz.
