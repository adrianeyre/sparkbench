## title

Bir ışık sensörü seç

## summary

LDR, ışık ne kadar parlaksa o kadar çok akım geçirir. Gün ışığında bir LED’i yakmak için herhangi bir LDR kullan.

## complete

LDR’n bir ışık anahtarı gibi çalışır. Karanlıkta direnci çok yüksektir, bu yüzden LED’e neredeyse hiç akım ulaşmaz. Parlak ışıkta direnci birkaç yüz ohma düşer ve LED yanar. GL5516 ile GL5539 aynı işi görür, ama GL5539 daha yüksek bir dirençle başlar.

## step:add-ldr

Bir **LDR** ekle. Hangisi olursa olur: **Işık sensörü (LDR)**, **LDR (GL5516)** ya da **LDR (GL5539)**. Bir bacağı kırmızı kablonun yanına, öbürü 330 Ω’luk direncin yanına gelsin. **Çalıştır**’a bas, sonra LDR’yi seç ve **Işık düzeyi**ni gece gibi 1 lx yap. LED karanlık kalır.

## step:shine-light

Şimdi gündüz. LDR’yi seç ve **Işık düzeyi**ni 1000 lx’e çıkar. LED yanar.

## tip:shine-light

LDR’yi seç, sonra Devre çalışırken **Işık düzeyi**ni yukarı kaydır.

## hint:needs-ldr

**Parçalar** çekmecesinden bir **LDR** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:ldr-not-in-loop

LDR, direnç ve LED, kırmızı kablodan siyah kabloya tek bir döngü oluşturmalı. LDR’nin bir bacağını kırmızı kablonun, öbürünü direncin yanına koy.

## hint:led-dark

LED yanıyor, ama sönük olmalı. LDR’yi seç ve **Işık düzeyi**ni 1 lx yap.

## hint:too-bright

LED yanıyor, ama sönük olmalı. LDR’yi seç ve **Işık düzeyi**ni 1 lx yap.

## hint:led-lit

LED akımı henüz doğru değil.

## hint:still-dark

LED hâlâ sönük. LDR’yi seç ve Devre çalışırken **Işık düzeyi**ni yükselt.

## deeper:ldr-curve

LDR, daha fazla ışık daha çok yük taşıyıcıyı serbest bıraktıkça direnci düşen bir malzeme parçasıdır. Düşüş diktir: on kat daha fazla ışık direnci yaklaşık üç dört kat azaltır. GL5516, 10 lx’te yaklaşık 7 kΩ’dur. GL5539, 10 lx’te yaklaşık 50 kΩ’dur, bu yüzden LED’in yanması için daha fazla ışığa ihtiyaç duyar.
