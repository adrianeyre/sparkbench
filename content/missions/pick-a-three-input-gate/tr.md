## title

Üç girişli bir kapı seç

## summary

Üç girişli bir AND, yalnızca üç düğme de basılı tutulduğunda LED’i yakar.

## complete

3 girişli AND üç düğmenin hepsine ihtiyaç duyar. Yalnızca ikisini basılı tutarsan LED karanlık kalır. 74HC10 (NAND) ve 74HC27 (NOR) da üç girişlidir, ama farklı yanıt verirler.

## step:add-chip

Üç **basmalı düğme** ve 10 kΩ’luk dirençleri hazır. Orta boşluğun üzerine üç girişli bir kapı çipi ekle. Bu Görev AND olanı, 74HC11’i kullanır. 74HC10 ve 74HC27 aynı gruptadır.

## step:add-led

Çipin çıkışından − tarafına 330 Ω’luk bir **direnç** ve yeşil bir **LED** ekle. **Çalıştır** düğmesine bas ve üç düğmeyi de basılı tut. LED yanar.

## hint:needs-gate

3 girişli kapı çipini **Parçalar** çekmecesinden orta boşluğa sürükle.

## hint:short-circuit

- ve − tarafları doğrudan birbirine bağlı. Onları bağlayan kabloyu çıkar.

## hint:needs-led

**Parçalar** çekmecesinden bir LED sürükle.

## hint:led-off-when-it-should-be-on

LED kapalı. Üç düğmeyi de basılı tut ve çipin AND olan (74HC11) olduğunu kontrol et.

## deeper:wider

Daha çok girişli bir kapı sadece daha çok soru sorar. 3 girişli NAND yalnızca üçü de yüksekken alçaktır. 3 girişli NOR yalnızca üçü de alçakken yüksektir.
