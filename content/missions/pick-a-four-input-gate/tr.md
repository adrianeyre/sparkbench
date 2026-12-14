## title

Dört girişli bir kapı seç

## summary

Dört girişli bir AND, yalnızca dört anahtarın hepsi açıkken bir LED'i yakar.

## complete

4 girişli AND, dört anahtarın hepsinin açık olmasını ister. Dört girişli kapılar 74HC ve CD4000 serilerinde AND, NAND, OR ve NOR olarak gelir.

## step:add-chip

Dört anahtarlı bir **DIP anahtar** hazır, hepsi açık. Ortadaki boşluğun üzerine dört girişli bir kapı çipi ekle. Bu Görev AND olanı, 74HC21'i kullanır. CD4082, 4000 serisindeki aynı kapıdır.

## step:add-led

Çipin çıkışından − tarafına 330 Ω'luk bir **direnç** ve yeşil bir **LED** ekle. **Çalıştır**'a bas. Dört giriş de yüksek, bu yüzden LED yanar.

## hint:needs-gate

**Parçalar** çekmecesinden 4 girişli kapı çipini ortadaki boşluğa sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:needs-led

**Parçalar** çekmecesinden bir LED sürükle.

## hint:led-off-when-it-should-be-on

LED kapalı. Dört anahtarın hepsinin açık olduğunu ve çipin AND olan (74HC21) olduğunu kontrol et.

## deeper:unused

4 girişli bir kapının boşta girişi yoktur: dördünün hepsi ayarlanmalı. Gerçek bir çipte açıkta bırakılan bir giriş gürültü yakalayabilir. Her girişi her zaman yüksek ya da düşük tut.
