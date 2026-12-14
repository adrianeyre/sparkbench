## title

Bir NAND kapısı seç

## summary

Herhangi bir NAND çipi, iki düğmeyi birden basılı tutana kadar bir LED'i yanık tutar.

## complete

NAND “AND değil” demektir. AND'in tersidir: iki düğme de basılı tutulmadıkça LED yanar. 74HCT00, 74LS00 ve CD4011 hep aynı şekilde çalışır.

## step:add-chip

İki **basmalı düğme** ve 10 kΩ'luk dirençleri hazır. Düğmelerin yanında, ortadaki boşluğun üzerine bir **NAND kapısı** çipi ekle. Herhangi bir NAND çipi olur: 74HCT00, 74LS00 ya da CD4011.

## step:add-led

Çipin çıkışından − tarafına 330 Ω'luk bir **direnç** ve yeşil bir **LED** ekle. **Çalıştır**'a bas. Hiçbir düğmeye basmazsan LED yanar. İki düğmeyi de basılı tut, LED söner.

## hint:needs-gate

**Parçalar** çekmecesinden kapı çipini tahtanın ortadaki boşluğuna sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:needs-led

**Parçalar** çekmecesinden bir LED sürükle.

## hint:led-off-when-it-should-be-on

LED kapalı. Çipin gücü olduğunu, hayalet ipucunun gösterdiği yerde durduğunu ve LED'in doğru yönde olduğunu kontrol et.

## deeper:universal

Bir NAND kapısı diğer tüm kapıları kurabilir. Birinin iki girişini birleştir, bir NOT kapın olur. Bir NAND'in arkasına NOT koy, bir AND'in olur. Çip üreticilerinin onu sevmesinin nedeni bu.
