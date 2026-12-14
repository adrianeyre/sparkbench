## title

Bir joystick oku

## summary

Başparmak joystick'i iki potansiyometre ve bir düğmedir. Bir kart çubuğun nerede olduğunu okur.

## complete

Kart çubuğunu okudu. Dinlenirken her eksen ortaya yakındır, yaklaşık 512. Bir uca kadar itilince yaklaşık 1023 okur. Çubuk iki potansiyometredir; biri sol ve sağ, biri yukarı ve aşağı içindir. Çubuğu içeri basmak bir düğmedir.

## step:add-stick

Tahtada bir kırmızı ve bir yeşil LED'li bir **mikrodenetleyici** kartı var. Bir **joystick** ekle. VRx ve VRy pinlerini kartın A0 ve A1 pinlerine, SW pinini 2. pine bağla. **+5V** pinini kartın 5V pinine, GND pinini siyah kabloya bağla.

## step:press-stick

**Çalıştır**'a bas ve **Seri monitör**'ü aç. Kart X ve Y'yi yazdırır, ikisi de 512'ye yakındır. Joystick'i seç ve **Basılı tut**'u kullan. Kart “pressed” kelimesini ekler.

## tip:press-stick

**Çalıştır**'a bas. **Seri monitör**'ü aç. Çubuğu içeri bas.

## hint:needs-stick

**Parçalar** çekmecesinden bir **joystick** sürükleyip tezgâha bırak.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:vrx-not-on-a0

Joystick'in VRx'i kartın A0 piniyle bağlanmalı.

## hint:vry-not-on-a1

Joystick'in VRy'si kartın A1 piniyle bağlanmalı.

## hint:sw-not-on-pin

Joystick'in SW'si kartın 2. piniyle bağlanmalı.

## hint:vcc-not-on-5v

Joystick'in +5V pini kartın 5V piniyle bağlanmalı.

## hint:gnd-not-to-minus

Joystick'in GND pini siyah kabloyla bağlanmalı.

## hint:press-not-seen

Kart basışı görmedi. **Çalıştır**'a bas, sonra joystick'i seç ve **Basılı tut**'u kullan. Beş kabloyu kontrol et.

## deeper:two-pots

Her eksen, çubuğun sürgüsünde durduğu 10 kΩ'luk bir potansiyometredir. Ortadayken sürgü besleme geriliminin yarısındadır, bu yüzden kart 1023 üzerinden yaklaşık 512 okur. Çubuğu bir yöne it, gerilim yükselir. Diğer yöne it, düşer.
