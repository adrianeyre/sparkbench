## title

555 yanıp söneni değiştir

## summary

Dört farklı 555 çipi aynı işi yapar. Bir LED'i yanıp söndürmek için hangisini istersen kullan.

## complete

LED'in yanıp sönüyor. Zamanlayıcı kondansatörü iki direnç üzerinden doldurur, sonra birinden boşaltır ve çıkış her seferinde değişir. 555, ICM7555, TLC555 ya da LMC555'in hepsi bu işi yapar. CMOS olanların çok daha az akıma ihtiyacı vardır.

## step:add-timer

İki direnç ve bir kondansatör zamanlayıcı için hazır. Bir **555 zamanlayıcı** ekle. Sade bir **555** iyi bir başlangıçtır. **ICM7555**, **TLC555** ya da **LMC555** de olur. 1. pin siyah kabloya gider. 4 ve 8 numaralı pinler kırmızı kabloya gider. 2 ve 6 numaralı pinler kondansatörün + bacağının yanına gider.

## step:add-led

Zamanlayıcının çıkışındaki (3. pin) 470 Ω'luk dirençten siyah kabloya bir **LED** ekle. Uzun bacağı dirence bakar. **Çalıştır**'a bas ve birkaç saniye yanıp sönmesini izle.

## hint:needs-timer

**Parçalar** çekmecesinden bir 555 zamanlayıcı sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:no-power

8. pin kırmızı kabloyla aynı sütunu paylaşmalı.

## hint:no-ground

1. pin siyah kabloyla aynı sütunu paylaşmalı.

## hint:threshold-not-on-capacitor

6. pin (eşik) kondansatörün + bacağıyla aynı sütunu paylaşmalı.

## hint:trigger-not-on-threshold

2. pin (tetik) bir Kabloyla 6. pine (eşik) bağlanmalı.

## hint:needs-led

**Parçalar** çekmecesinden bir LED sürükle.

## hint:led-not-on-output

LED, zamanlayıcının çıkışından (3. pin) siyah kabloya, 470 Ω'luk dirençle bir zincir oluşturmalı. Uzun bacağı dirençin yanına gider.

## hint:keep-running

Yanıp söndüğünü görebilmen için birkaç saniye çalışır tut.

## hint:never-on

LED hiç yanmadı. Uzun bacağının dirençin yanında olduğunu kontrol et.

## hint:never-off

LED yanık kalıyor. Kondansatörü ve 2 ile 6 numaralı pinlerin bağlı olduğunu kontrol et.

## deeper:cmos-timers

Sade 555 bipolar bir çiptir. ICM7555, TLC555 ve LMC555 CMOS'tur. Aynı süreleri aynı matematikle belirlerler:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) $$

Burada bu 1,44 ÷ (21 000 × 0,00001), saniyede yaklaşık 6,9 yanıp sönme eder. CMOS çipler çok küçük akımlar çeker, bu yüzden yavaş süreler için dev dirençler ve küçük kondansatörler kullanabilirler. Çıkışları da besleme gerilimine kadar çıkar.
