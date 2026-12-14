## title

Bir PTC akımı keser

## summary

PTC termistör, NTC'nin tersini yapar: ısındıkça direnci artar. Onu bir LED'i korumak için kullan.

## complete

Koruman çalışıyor. Soğuk bir PTC yalnızca 1 kΩ'dur, bu yüzden LED yaklaşık 5 mA çeker. PTC 100 °C'ye ısındıkça direnci 5 kΩ'un üzerine çıkar ve akım yaklaşık 1 mA'e düşer. Bir PTC devreyi böyle korur: daha fazla ısı daha az akım demektir, yani yeniden soğur.

## step:add-ptc

Bir **PTC termistör** ekle. Bir bacağı kırmızı kablonun, diğeri 470 Ω'luk direncin yanına gider. **Çalıştır**'a bas. Soğuk, bu yüzden LED parlar.

## step:heat-it

PTC'yi seç ve **Sıcaklık** değerini 100 °C'ye çıkar. Direnci yükselir, bu yüzden LED akımı 2 mA'in altına düşer.

## tip:heat-it

PTC termistörü seç, sonra Devre çalışırken **Sıcaklık** değerini yukarı kaydır.

## hint:needs-ptc

**Parçalar** çekmecesinden bir **PTC termistör** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:ptc-not-in-loop

PTC, direnç ve LED, kırmızı kablodan siyah kabloya tek bir döngü oluşturmalı.

## hint:led-glow

LED akımı henüz doğru değil.

## hint:led-dim

LED sönük ya da karanlık. PTC'nin döngüde olduğunu ve bir Kablo olmadığını kontrol et.

## hint:led-weak

LED akımı henüz yeterince düşük değil.

## hint:ptc-still-cool

Akım hâlâ yüksek. PTC'yi seç ve **Sıcaklık** değerini 100 °C'ye çıkar.

## deeper:ptc-fuse

Birçok PTC parçası kendini sıfırlayan sigortadır. Çok fazla akım onları ısıtır, dirençleri fırlar ve akım zayıf bir sızıntıya düşer. Arıza gidip parça soğuyunca yeniden çalışır. Buradaki simüle PTC, 25 °C'de 1 kΩ'dan 100 °C'de yaklaşık 5 kΩ'a çıkar.
