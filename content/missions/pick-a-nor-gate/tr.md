## title

Bir NOR kapısı seç

## summary

Her NOR çipi, düğmelerden birini basılı tutana kadar bir LED’i yanık tutar.

## complete

NOR “OR değil” demektir. LED yalnızca hiçbir düğme basılı tutulmuyorken yanar. 74HCT02 ve CD4001 ikisi de bunu yapar, pinleri farklı yerlerde olsa da.

## step:add-chip

İki **basmalı düğme** ve 10 kΩ’luk dirençleri hazır. Düğmelerin yanındaki orta boşluğun üzerine bir **NOR kapısı** çipi ekle. Her NOR çipi olur: bir 74HCT02 ya da bir CD4001.

## step:add-led

Çipin çıkışından − tarafına 330 Ω’luk bir **direnç** ve yeşil bir **LED** ekle. **Çalıştır** düğmesine bas. Hiçbir düğme basılı değilken LED yanar. Düğmelerden birini basılı tut, söner.

## hint:needs-gate

Kapı çipini **Parçalar** çekmecesinden kartın orta boşluğuna sürükle.

## hint:short-circuit

- ve − tarafları doğrudan birbirine bağlı. Onları bağlayan kabloyu çıkar.

## hint:needs-led

**Parçalar** çekmecesinden bir LED sürükle.

## hint:led-off-when-it-should-be-on

LED kapalı. Çipin gücü olduğunu, hayalet ipucunun gösterdiği yerde durduğunu ve LED’in doğru yöne baktığını kontrol et.

## deeper:pins

74HCT02’nin çıkışı önce gelir, 1. pinde. CD4001’in girişleri önce gelir, 1. ve 2. pinlerde. Elindeki çipin veri sayfasını her zaman oku. Bütün kapıların aynı yerleşime sahip olduğunu varsayma.
