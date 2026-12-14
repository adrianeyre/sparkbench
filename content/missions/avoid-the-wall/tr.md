<!-- Mission 115. Words only: the circuit and checks are in avoid-the-wall.json. -->

## title

Engelden kaçan robot

## summary

Robotun ultrasonik sensörünü karta bağla, böylece Programı robotu bir duvara çarpmadan önce durdurabilsin.

## complete

Robotun duvara değmeden önünde durdu. Program sensörle saniyede yaklaşık elli kez ses darbesi gönderir. Yankı bir şeyin 20 cm'den yakın olduğunu söyleyince robot durur ve başka yöne döner.

## step:add-echo-resistor

Sensörün **Echo** kablosu kartın 11 numaralı pinine bir **direnç** üzerinden ulaşmalı. Bir şeyler ters giderse direnç pini korur. Direnci hayalet ipucunun gösterdiği yere ekle.

## step:stop-in-time

**Arena**'yı aç ve **Çalıştır**'a bas. Robot duvara doğru gider. Hedef bölgesinde, duvardan yaklaşık 20 cm uzakta durmalı ve duvara hiç değmemeli. Sonra başka yöne döner.

## tip:stop-in-time

Tezgâh'ın üstünden **Arena**'yı seç, sonra **Çalıştır**'a bas. Tezgâh'ta çalıştırırsan robot bir desteğin üstünde durur, bu yüzden gidemez. Böyle olursa **Sıfırla**'ya bas ve Arena'da yeniden çalıştır.

## hint:needs-resistor

Parça çekmecesinden bir direnç ekle.

## hint:echo-not-joined

Direnç, sensörün Echo kablosunu kartın 11 numaralı pinine bağlamalı. Onu hayalet ipucunun gösterdiği yere koy.

## hint:missed-stop-zone

Robot hedef bölgesinde durmadı. Çalıştırmanın Arena'da olduğunu kontrol et.

## hint:hit-the-wall

Robot duvara değdi. Yankı olmadan Program duvarın ne kadar uzakta olduğunu bilemez. Direncin Echo kablosunu 11 numaralı pine bağladığını kontrol et.

## deeper:speed-of-sound

Ses saniyede yaklaşık 343 metre, yani mikrosaniyede 0.0343 cm yol alır. Ses darbesi duvara gidip geri gelir, bu yüzden uzaklık yankı süresi × 0.0343 ÷ 2 olur. Bu, yankı süresi ÷ 58 ile aynıdır; Program da böyle hesaplar.
