## title

Bir Zener referansı

## summary

Bir Zener diyot dengeli bir gerilimi tutar. Her Zener'in kendi değeri vardır, mesela 3,3 V, 5,1 V ya da 12 V.

## complete

Zener kendi üzerinde dengeli bir gerilim tuttu ve direnç 18 V'un geri kalanını aldı. Her Zener kendi sayısını tutar: 3,3 V'luk yaklaşık 3,3 V, 12 V'luk yaklaşık 12 V tutar. TVS diyot, bir devreyi gerilim sivri uçlarından koruyan sağlam bir Zener'dir.

## step:add-zener

Besleme 18 V'a ayarlı bir **DC besleme**. 470 Ω'luk bir direnç boş bir sütuna gider. O sütundan − ucuna, ters olarak bir **Zener diyot** ekle: çizgisi dirence gider. **5,1 V'luk Zener** iyi bir başlangıçtır. **3,3 V**, **4,7 V**, **6,2 V**, **9,1 V**, **12 V**'luk bir Zener ya da bir **TVS diyot** da olur. **Çalıştır**'a bas.

## step:add-led

**LED**'i 1 kΩ'luk dirençten sonra ekle. Uzun bacağı dirençin yanına gider. **Çalıştır**'a bas. LED, Zener'in oluşturduğu dengeli gerilimden yanar.

## hint:needs-zener

**Parçalar** çekmecesinden bir Zener diyot sürükleyip tahtaya bırak.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:zener-not-to-minus

Zener'in düz ucu (anot) − rayına bağlanmalı.

## hint:zener-not-to-resistor

Zener'in çizgisi (katot) 470 Ω'luk dirençle aynı sütunu paylaşmalı.

## hint:zener-current

Zener'in akımı henüz doğru değil.

## hint:zener-not-holding

Zener ters yönde iletmiyor. Çizgisi dirence bakmalı ve besleme 18 V olmalı.

## hint:zener-voltage

Zener'in üzerindeki gerilim henüz doğru değil.

## hint:zener-high

Gerilim çok yüksek. Zener doğru yönde mi?

## hint:needs-led

**Parçalar** çekmecesinden bir LED sürükleyip tahtaya bırak.

## hint:led-not-in-place

LED, 1 kΩ'luk dirençten − ucuna gider; uzun bacağı dirençin yanında olur.

## hint:led-current

LED akımı henüz doğru değil.

## hint:led-dark

LED sönük. Doğru yönde mi?

## hint:supply-not-18

Beslemeyi seç ve **Gerilim**'ini 18 V yap.

## deeper:zener-share

Ters bağlandığında bir Zener herhangi bir diyot gibi davranır: yaklaşık 0,7 V'ta iletir. Doğru yönde ise üzerindeki gerilim anma değerine ulaşana kadar engeller, sonra sert bir şekilde iletir ve o gerilimi tutar. Aradaki farkı direnç alır: 18 V üzerinde 5,1 V'luk bir Zener için 470 Ω'luk direncin uçlarında 12,9 V olur, yani yaklaşık 27 mA akar.
