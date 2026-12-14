## title

Bir NOT kapısı seç

## summary

Herhangi bir NOT çipi, sen düğmeyi basılı tutana kadar bir LED'i yakar.

## complete

NOT kapısı girişini tersine çevirir. Düğme yukarıdayken giriş düşüktür, bu yüzden çıkış yüksektir ve LED yanar. 74HCT04, 74LS04 ve CD4069'un hepsi bunu yapar, her biri altı kez.

## step:add-chip

Bir **basmalı düğme** ve 10 kΩ'luk direnci hazır. Düğmenin yanına, ortadaki boşluğun üzerine bir **NOT kapısı** çipi ekle. Herhangi bir NOT çipi olur: 74HCT04, 74LS04 ya da CD4069.

## step:add-led

Çipin çıkışından − tarafına 330 Ω'luk bir **direnç** ve kırmızı bir **LED** ekle. **Çalıştır**'a bas. Düğme yukarıda, bu yüzden LED yanıyor. Düğmeyi basılı tut, LED söner.

## hint:needs-gate

**Parçalar** çekmecesinden NOT kapısı çipini tahtanın ortadaki boşluğuna sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:needs-led

**Parçalar** çekmecesinden bir LED sürükle.

## hint:led-off-when-it-should-be-on

LED sönük. Çipin gücü olup olmadığını, hayalet ipucunun gösterdiği yerde durup durmadığını ve LED'in doğru yöne bakıp bakmadığını kontrol et.

## deeper:six

Altılı eviren çip altı NOT kapısı içerir. Burada yalnızca ilkini kullanıyoruz. Diğer beşi, girişleri bağlanmadan boşta durur.
