## title

İki tuş takımlı menü

## summary

5 yönlü bir anahtar her yön için bir pin kullanır. AD tuş takımı beş düğmeyi tek bir analog pine koyar.

## complete

Kart, bastığın her düğmeyi adıyla söyledi. 5 yönlü anahtar beş pine ve ortak bir kabloya ihtiyaç duydu. AD tuş takımı yalnızca bir pine ihtiyaç duydu: her düğme kendi gerilimini üretir ve kart onları okumaya bakarak ayırt eder.

## step:add-ad

Sarı LED'li bir **mikrodenetleyici** kartı zaten hazır. Bir **AD tuş takımı** ekle. OUT pinini kartın A0 pinine, **+** pinini 5V pinine, GND pinini de siyah kabloya bağla. **Çalıştır**'a bas, tuş takımını seç ve **Düğme 3**'e bas.

## step:add-nav

Bir **5 yönlü gezinme anahtarı** ekle. COM pinini siyah kabloya bağla. UP, DWN, LFT, RHT ve MID pinlerini kartın 2, 3, 4, 5 ve 6 pinlerine bağla. **Çalıştır**'a bas, anahtarı seç ve **Yukarı it**'i kullan.

## hint:needs-ad

**Parçalar** çekmecesinden bir **AD tuş takımı**'nı tezgâha sürükle.

## hint:out-not-on-a0

Tuş takımının OUT pini kartın A0 pinine bağlanmalı.

## hint:vcc-not-on-5v

Tuş takımının + pini kartın 5V pinine bağlanmalı.

## hint:ad-gnd-not-to-minus

Tuş takımının GND pini siyah kabloya bağlanmalı.

## hint:button-not-seen

Kart “Button 3”ü görmedi. **Çalıştır**'a bas, sonra tuş takımını seç ve **Düğme 3**'e bas.

## hint:needs-nav

**Parçalar** çekmecesinden bir **5 yönlü gezinme anahtarı**'nı tezgâha sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:com-not-to-minus

Anahtarın COM pini siyah kabloya bağlanmalı.

## hint:up-not-on-pin

Anahtarın UP pini kartın 2 numaralı pinine bağlanmalı.

## hint:mid-not-on-pin

Anahtarın MID pini kartın 6 numaralı pinine bağlanmalı.

## hint:up-not-seen

Kart “Up”ı görmedi. **Çalıştır**'a bas, sonra anahtarı seç ve **Yukarı it**'i kullan.

## deeper:ladder-of-voltages

AD tuş takımının içinde, besleme ile OUT pini arasında bir direnç dizisi vardır. Her düğme diziye farklı bir yerden dokunur, bu yüzden her biri kendi gerilimini üretir. Tek bir analog pin beş düğmeyi ayırt edebilir. Bedeli, aynı anda basılan iki düğmenin karışık bir okuma vermesidir.
