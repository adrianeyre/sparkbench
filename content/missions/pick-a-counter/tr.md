## title

İkili bir sayıcı seç

## summary

İkili sayıcı bir saatin vuruşlarını sayar ve sayıyı dört LED'de gösterir.

## complete

Sayıcı her vuruşta bir ekledi. Dört LED sayıyı ikili olarak gösterir: 1, 2, 4 ve 8. 74HC393, 74HCT393 ve 74LS393 hepsi aynı şekilde sayar.

## step:add-chip

555 zamanlayıcı yavaş bir saat üretir, saniyede yaklaşık iki vuruş. Orta boşluğun üzerine, yanına bir **ikili sayıcı** yongası ekle. Herhangi biri olur: 74HC393, 74HCT393 ya da 74LS393.

## step:add-leds

Sayıcının dört çıkışından − tarafına, her biri 330 Ω'luk **dirençle** birlikte dört **LED** ekle. **Çalıştır**'a bas. Yeşil LED, yani en düşük bit, her vuruşta yanıp söner. Diğerleri daha yavaş yanıp söner.

## hint:needs-chip

**Parçalar** çekmecesinden sayıcı yongasını orta boşluğa sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:needs-leds

**Parçalar** çekmecesinden dört LED sürükle.

## hint:keep-running

LED'lerin yanıp söndüğünü görmek için birkaç saniye çalışır halde bırak.

## hint:never-on

Bir LED henüz yanmadı. Her LED'in hangi yöne baktığını kontrol et.

## hint:never-off

Bir LED yanık kalıyor. Her birinin kendi sayıcı çıkışına bağlı olduğunu kontrol et.

## deeper:binary

Her çıkış, bir öncekinin yarı hızıyla döner. LED'leri 1, 2, 4 ve 8 olarak oku; desen 0'dan 15'e sayar, sonra yeniden başlar.
