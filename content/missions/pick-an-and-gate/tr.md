## title

Bir AND kapısı seç

## summary

Herhangi bir AND çipi, yalnızca iki düğmeyi birden basılı tuttuğunda bir LED'i yakar.

## complete

AND çipi iki düğmeyi de kontrol etti. Yalnızca birini basılı tutarsan LED karanlık kalır. 74HCT08, 74LS08 ve CD4081 aynı işi yapar, bu yüzden hangisi olsa olurdu.

## step:add-chip

İki **basmalı düğme** ve 10 kΩ'luk dirençleri hazır. Düğmelerin yanında, ortadaki boşluğun üzerine bir **AND kapısı** çipi ekle. Herhangi bir AND çipi olur: 74HCT08, 74LS08 ya da CD4081.

## step:add-led

Çipin çıkışından − tarafına 330 Ω'luk bir **direnç** ve yeşil bir **LED** ekle. **Çalıştır**'a bas ve iki düğmeyi **Basılı tut** ile basılı tut. LED yanar.

## hint:needs-gate

**Parçalar** çekmecesinden kapı çipini tahtanın ortadaki boşluğuna sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:needs-led

**Parçalar** çekmecesinden bir LED sürükle.

## hint:led-off-when-it-should-be-on

LED kapalı. Çipin gücü olduğunu, hayalet ipucunun gösterdiği yerde durduğunu ve LED'in doğru yönde olduğunu kontrol et.

## deeper:many-chips

Aynı iş birkaç çipte bulunur. **74HCT08** ve **74LS08**, iki farklı aileden 74 serisi çiplerdir. **CD4081** 4000 serisi bir çiptir. Biraz farklı besleme gerilimleri ister ve biraz farklı yüksek seviye verir, ama her birinin içinde dört AND kapısı vardır.
