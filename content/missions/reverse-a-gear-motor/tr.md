## title

Bir redüktörlü motoru ters çevir

## summary

SN754410 ya da L293D gibi bir H köprüsü çipi, bir motorun iki yöne de dönmesini sağlar. İki anahtar ileri ya da geri yönünü seçer.

## complete

Çip, motorun iki bağlantısını senin yerine değiştirir. Bir anahtar akımı motordan bir yöne, diğeri öbür yöne gönderir. SN754410 ya da L293D gibi bir H köprüsü çipi, oyuncak arabaların ve robotların çoğunun geri gitme yoludur.

## step:add-driver

Bir **H köprüsü sürücü çipi** ekle. **SN754410** iyi bir başlangıçtır; **L293D** içeriden aynıdır. Onu orta boşluğun üzerine koy. 1, 8 ve 16 numaralı pinleri kırmızı kablonun, 4 numaralı pini siyah kablonun yanına gelsin. 2 ve 7 numaralı pinler iki anahtara gider.

## step:add-motor

Çipin 3 ve 6 numaralı pinleri arasına bir **redüktörlü motor** ekle. **Çalıştır**’a bas, soldaki anahtarı seç ve **Anahtar açık**’ı işaretle: motor ileri döner.

## step:go-backwards

Soldaki anahtarı kapat. Sağdaki anahtarı seç ve **Anahtar açık**’ı işaretle. Motordan geçen akım öbür yöne akar, bu yüzden motor geri döner.

## tip:go-backwards

Soldaki anahtarı kapat, sonra sağdaki anahtarı seç ve **Anahtar açık**’ı işaretle.

## hint:needs-driver

**Parçalar** çekmecesinden bir **SN754410** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:enable-not-high

1 numaralı pin (etkinleştirme pini) kırmızı kabloyla aynı sütunda olmalı.

## hint:power-not-high

16 numaralı pin kırmızı kabloyla aynı sütunda olmalı.

## hint:ground-not-low

4 numaralı pin siyah kabloyla aynı sütunda olmalı.

## hint:input-not-on-button

2 numaralı pin soldaki anahtarla aynı sütunda olmalı.

## hint:needs-motor

**Parçalar** çekmecesinden bir **redüktörlü motor** sürükle.

## hint:motor-not-on-out1

Motorun + bacağı çipin 3 numaralı piniyle aynı sütunda olmalı.

## hint:motor-not-on-out2

Motorun − bacağı çipin 6 numaralı piniyle aynı sütunda olmalı.

## hint:forward-current

Motor henüz doğru akımı almıyor.

## hint:motor-still

Motor dönmüyor. Soldaki anahtarı seç ve **Anahtar açık**’ı işaretle.

## hint:backward-volts

Motor henüz geri dönmüyor.

## hint:wrong-way

Motor hâlâ ileri dönüyor. Soldakini kapat, sağdakini aç.

## deeper:the-h

Çipin motorun etrafında, H harfi gibi çizilmiş dört anahtarı vardır. Sol üsttekini ve sağ alttakini kapatırsan akım motordan bir yöne gider. Öbür çifti kapatırsan öbür yöne gider.

## deeper:two-chips

L293D ile SN754410’un pinleri aynıdır. SN754410 biraz daha fazla akıma dayanır ve biraz daha az gerilim kaybeder. Yani birini diğeriyle değiştirebilirsin.
