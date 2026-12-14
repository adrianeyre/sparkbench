## title

Bir D flip-flop seç

## summary

D flip-flop, bir anahtarı yalnızca saat düğmesine bastığında kopyalar ve sonra onu hatırlar.

## complete

D flip-flop bir biti sakladı. Anahtar neyin saklanacağını, saat düğmesi ise ne zaman saklanacağını söyledi. 74HCT74 ve 74LS74 yongalarının her biri bunlardan ikisini barındırır.

## step:add-chip

Bir **mandallı anahtar** (açık) ve bir **basmalı düğme** hazır. Orta boşluğun üzerine, yanlarına bir **D flip-flop** yongası ekle. Herhangi biri olur: 74HCT74 ya da 74LS74, ya da 74HC74.

## step:add-led

Q çıkışından − tarafına 330 Ω'luk bir **direnç** ve yeşil bir **LED** ekle. **Çalıştır**'a bas. Düğmeye **Basılı tut** ile dokun ve bırak. LED yanar ve yanık kalır.

## hint:needs-chip

**Parçalar** çekmecesinden D flip-flop yongasını orta boşluğa sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:needs-led

**Parçalar** çekmecesinden bir LED sürükle.

## hint:bit-not-stored

LED sönük. Veri anahtarı açık mı? Saat düğmesine bir kez dokun ve bırak.

## deeper:edge

D flip-flop, D'yi yalnızca saatin yükseldiği anda Q'ya kopyalar. Diğer tüm zamanlarda D'yi yok sayar. Bir biti böyle tutar.
