## title

Bir OR kapısı seç

## summary

Her OR çipi, düğmelerden birini basılı tuttuğunda bir LED’i yakar.

## complete

OR çipi, düğmelerden biri basılı tutulunca LED’i yakar. İki kapılı bir kapı zili bu şekilde çalışır. 74HCT32, 74LS32 ve CD4071’in hepsi aynı yanıtları verir.

## step:add-chip

İki **basmalı düğme** ve 10 kΩ’luk dirençleri hazır. Düğmelerin yanındaki orta boşluğun üzerine bir **OR kapısı** çipi ekle. Her OR çipi olur: bir 74HCT32, bir 74LS32 ya da bir CD4071.

## step:add-led

Çipin çıkışından − tarafına 330 Ω’luk bir **direnç** ve yeşil bir **LED** ekle. **Çalıştır** düğmesine bas ve yalnızca ilk düğmeyi basılı tut. LED yanar.

## hint:needs-gate

Kapı çipini **Parçalar** çekmecesinden kartın orta boşluğuna sürükle.

## hint:short-circuit

- ve − tarafları doğrudan birbirine bağlı. Onları bağlayan kabloyu çıkar.

## hint:needs-led

**Parçalar** çekmecesinden bir LED sürükle.

## hint:led-off-when-it-should-be-on

LED kapalı. Çipin gücü olduğunu, hayalet ipucunun gösterdiği yerde durduğunu ve LED’in doğru yöne baktığını kontrol et.

## deeper:truth-table

OR, herhangi bir giriş yüksekken yüksektir:

- A alçak, B alçak: alçak
- A yüksek, B alçak: yüksek
- A alçak, B yüksek: yüksek
- A yüksek, B yüksek: yüksek
