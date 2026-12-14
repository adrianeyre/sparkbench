## title

Delikli plakete bir ışık lehimle

## summary

Delikli bir plakette gizli bağlantı yoktur. Üzerine bir direnç ve bir LED lehimle, pedlerini birleştir ve LED'i yak.

## complete

LED'in parlıyor. Delikli bir plakette sen birleştirene kadar hiçbir şey birleşik değildir. Lehim noktaları her bacağı pedine sabitler. Lehim köprüleri bir pedi sonrakine bağlar. Akım pilden çıkıp direncin ve LED'in içinden geçti ve geri döndü.

## step:solder-resistor

**Delikli plaket**, bakır pedlerden oluşan bir plakettir. Breadboard'dan farklı olarak içinde hiçbir ped birleşik değildir. Pilin kırmızı ucu ped **b1**'de biter. Direnç **a1** ve **a5** pedlerinin üzerinde durur.

Direnci seç ve iki bacağı da sabitlemek için **Lehimle**'ye bas. Sonra **Lehim köprüsü** aracını seç ve ped **b1**'e, sonra ped **a1**'e tıkla. Bu, kırmızı ucu dirence bağlar. Durmak için **Lehim köprüsü**'ne tekrar bas.

## tip:solder-resistor

Direnci seç, **Lehimle**'ye bas, sonra ped b1'i ped a1'e bağlamak için **Lehim köprüsü** aracını kullan.

## step:join-led

LED **a6** ve **a7** pedlerinin üzerinde durur. Uzun bacağı (anot) **a6**'dadır. LED'i seç ve **Lehimle**'ye bas. Sonra ped **a5**'i ped **a6**'ya bağlamak için **Lehim köprüsü** aracını kullan. Direnç artık LED'i besler.

## tip:join-led

LED'i seç, **Lehimle**'ye bas, sonra ped a5'i ped a6'ya bağlamak için **Lehim köprüsü** aracını kullan.

## step:close-loop

Bir uç kaldı: pilin siyah ucu ped **b7**'de biter. Ped **a7**'yi ped **b7**'ye bağlamak için **Lehim köprüsü** aracını kullan. Bu, döngüyü kapatır.

## tip:close-loop

Ped a7'yi ped b7'ye bağlamak için **Lehim köprüsü** aracını kullan.

## step:run-it

**Çalıştır**'a bas. LED parlamalı. LED, 5 ile 20 mA arasındaki bir akımdan memnundur.

## tip:run-it

**Çalıştır**'a bas. Parlamıyorsa her bacağın lehimlendiğini kontrol et.

## hint:resistor-not-joined

Kırmızı uç dirence ulaşmalı. Direncin iki bacağını da lehimle, sonra ped b1'i ped a1'e köprüle.

## hint:led-not-joined

Direnç ve LED birleşik olmalı. LED'in bacaklarını lehimle, sonra ped a5'i ped a6'ya köprüle.

## hint:loop-not-closed

Döngü henüz kapalı değil. Ped a7'yi ped b7'ye köprüle ve LED'in kısa bacağının lehimlendiğini kontrol et.

## hint:led-current

LED'den geçen akım henüz güvenli aralıkta değil.

## hint:led-dark

Neredeyse hiç akım akmıyor. **Çalıştır**'a bas ve her bacağın lehimlendiğini kontrol et.

## hint:too-bright

Çok fazla akım akıyor. Direnci seç ve 470 Ω gibi daha büyük bir değer seç.

## deeper:why-solder

Breadboard'da yaylı klipsler her bacağı tutar ve delikleri bir şerit içinde birleştirir. Bu hızlıdır ama kalıcı değildir. Delikli plakette erimiş lehim hem yapıştırıcı hem de kablodur. Bir lehim noktası bir bacağı pedine kalıcı olarak tutar, bir köprü de akımı bir pedden sonrakine taşır.

Lehim, düşük ısıda eriyen bir metal karışımıdır. Bakırın üzerine akar ve sertleşir. İyi bir lehim noktası parlaktır. Mat ve topaklı olan akımı iletmeyebilir, buna soğuk lehim denir.
