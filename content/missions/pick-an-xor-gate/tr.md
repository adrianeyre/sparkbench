## title

Bir XOR kapısı seç

## summary

Herhangi bir XOR çipi, iki düğme farklı olduğunda bir LED yakar.

## complete

XOR, “özel VEYA” demektir. LED, tam olarak bir düğme basılı tutulduğunda yanar. İkisi de basılıysa ya da hiçbiri basılı değilse karanlık kalır. 74HCT86 ve CD4070 ikisi de böyle çalışır.

## step:add-chip

İki **basmalı düğme** ve onların 10 kΩ dirençleri hazır. Düğmelerin yanında, ortadaki boşluğun üzerine bir **XOR kapısı** çipi ekle. Herhangi bir XOR çipi olur: 74HCT86 ya da CD4070.

## step:add-led

Çipin çıkışından − tarafına 330 Ω’luk bir **direnç** ve yeşil bir **LED** ekle. **Çalıştır**’a bas ve yalnızca ilk düğmeyi basılı tut. LED yanar.

## hint:needs-gate

Kapı çipini **Parçalar** çekmecesinden kartın ortadaki boşluğuna sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:needs-led

**Parçalar** çekmecesinden bir LED sürükle.

## hint:led-off-when-it-should-be-on

LED kapalı. Çipin beslendiğini, hayalet ipucunun gösterdiği yerde durduğunu ve LED’in doğru yöne baktığını kontrol et.

## deeper:checking-bits

XOR, iki bitin ne zaman farklı olduğunu söyler. Bilgisayarlar bunu bitleri toplamak ve iki sayının eşleştiğini denetlemek için kullanır: her XOR çıkışı düşükse sayılar aynıdır.
