## title

Karşılaştırıcıyla yağmur alarmı

## summary

Bir karşılaştırıcı bir yağmur sensörünü izler ve sensör ıslandığında bir LED yakar. Bu işi iki çip yapabilir.

## complete

Yağmur alarmın çalışıyor. Karşılaştırıcı yalnızca hangi girişin daha yüksek olduğunu sorar. Islak sensör − girişini 4,5 V'luk referansın üstüne çıkardığında çıkış aşağı çekilir ve LED yanar. Bu işi bir LM393 ya da LM2903 yapabilir.

## step:add-comparator

4,5 V'luk bir referans ve bir yağmur sensörü hazır. Bir **çift karşılaştırıcı** ekle. **LM393** iyi bir başlangıç. **LM2903** de olur. Besleme pini (**vcc**) kırmızı kabloya, **gnd** pini siyah kabloya gider. + girişi referansın yanına gider. − girişi yağmur sensörünün yanına gider.

## step:add-led

1 kΩ'luk dirençten karşılaştırıcının çıkışına bir **LED** ekle. Uzun bacağı dirence bakar. **Çalıştır**'a bas. Kuru, bu yüzden LED kapalı. Yağmur sensörünü seç ve **Nem** değerini 80'e kadar yukarı kaydır.

## hint:needs-comparator

**Parçalar** çekmecesinden bir çift karşılaştırıcı sürükle. LM393 iyi bir seçimdir.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:no-power

Karşılaştırıcının **vcc** pini kırmızı kabloyla aynı sütunu paylaşmalı. **gnd** pini siyah kabloya gider.

## hint:minus-not-on-sensor

Karşılaştırıcının − girişi, 10 kΩ'luk direncin gittiği yağmur sensörünün alt bacağıyla aynı sütunu paylaşmalı.

## hint:reference-wrong

- girişi yaklaşık 4,5 V'ta olmalı. Referansı oluşturan iki 10 kΩ'luk dirençle aynı sütunu paylaştığını kontrol et.

## hint:led-not-to-output

Direnç ve LED, kırmızı kablodan karşılaştırıcının çıkışına bir zincir oluşturmalı; LED'in kısa bacağı çıkışta olmalı.

## hint:led-current

LED henüz yapması gerekeni yapmıyor.

## hint:still-dry

LED karanlık. Sensörü ıslat: onu seç ve Devre çalışırken **Nem** değerini yükselt.

## deeper:open-collector

Bu karşılaştırıcıların çıkışı açık kolektörlüdür. Yalnızca aşağı çekebilir. − girişi + girişinden yüksek olduğunda çıkışı 0 V'a bağlar ve LED yanar. Aksi halde bırakır ve LED'in yolu kalmaz. Kuruyken sensör yaklaşık 40 kΩ'dur ve − yaklaşık 1,8 V'ta durur. %80 nemde yaklaşık 4 kΩ'a düşer ve − yaklaşık 6,4 V'a çıkar.
