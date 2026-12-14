## title

Kısmak için bir düğmeyi çevir

## summary

Döner enkoder her adımda bir klikle durmadan döner. Bir kart klikleri sayar ve bir LED'i kısar.

## complete

Düğmeyi üç klik çevirdin ve kart 3 saydı. Döner enkoder iki darbe sinyali gönderir, CLK ve DT. Değişme sıraları karta hangi yöne çevirdiğini söyler ve her klik bir sayımdır.

## step:add-encoder

Tahtada sarı bir LED'li bir **mikrodenetleyici** kartı var. Bir **döner enkoder** ekle. CLK, DT ve SW pinlerini kartın 2, 3 ve 4 numaralı pinlerine bağla. **+** pinini kartın 5V pinine, GND pinini de siyah kabloya bağla.

## step:turn-knob

**Çalıştır**'a bas ve **Seri monitör**'ü aç. Düğmeyi üç klik çevir. Kart "Brightness: 3" yazar ve LED daha parlak yanar.

## tip:turn-knob

**Çalıştır**'a bas. **Seri monitör**'ü aç. Düğmeyi üç klik çevir.

## hint:needs-encoder

**Parçalar** çekmecesinden **Tezgâh**'a bir **döner enkoder** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:clk-not-on-pin

Enkoderin CLK'sı kartın 2 numaralı pinine bağlanmalı.

## hint:dt-not-on-pin

Enkoderin DT'si kartın 3 numaralı pinine bağlanmalı.

## hint:sw-not-on-pin

Enkoderin SW'si kartın 4 numaralı pinine bağlanmalı.

## hint:vcc-not-on-5v

Enkoderin + pini kartın 5V pinine bağlanmalı.

## hint:gnd-not-to-minus

Enkoderin GND pini siyah kabloya bağlanmalı.

## hint:turn-not-seen

Kart üç klik saymadı. **Çalıştır**'a bas, sonra enkoderi seç ve düğmeyi çevir. Beş kabloyu kontrol et.

## deeper:quadrature

Enkoderin içinde çeyrek tur arayla açılıp kapanan iki anahtar vardır. Bir yöne çevirirsen CLK, DT'den önce değişir. Diğer yöne çevirirsen önce DT değişir. Kartın yalnızca hangisinin önce geldiğini görmesi yeter. Buna **karesel çözümleme** denir. Potansiyometrenin aksine enkoderin uç durdurucusu ve sabit konumu yoktur: yalnızca ne kadar hareket ettiğini bildirir.
