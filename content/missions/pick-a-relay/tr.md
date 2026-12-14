## title

Bir röle seç

## summary

Röle, bir mıknatısla çalışan bir anahtardır. Bobini doğru gerilimi ister: 3, 5, 12 ya da 24 V.

## complete

Bobin röleyi çevirdi ve kontaklar LED’i yaktı. 3 V, 5 V, 12 V ya da 24 V’luk bir röle çalışır, ama her birinin bobinine uyan bir besleme ihtiyacı vardır. Bobin ile kontaklar birbirine bağlı değildir, bu yüzden küçük bir devre başka bir devreyi açıp kapatabilir.

## step:add-relay

Kartta 1 kΩ dirençli yeşil bir LED var. Bir **röle** ekle. **C1** pini kırmızı telin yanına, **C2** pini siyah telin yanına gider. **COM** pini kırmızı telin yanına, **NO** pini dirence gider. **12 V röleyi** kullan ya da başka birini: **3 V**, **5 V** ya da **24 V**.

## step:match-coil

**DC besleme**’yi seç ve **Gerilim**’ini rölenin bobinine uyacak şekilde ayarla: 12 V’luk röle için 12 V. **Çalıştır**’a bas. Röle çevirir ve LED yanar.

## tip:match-coil

**DC besleme**’yi seç ve **Gerilim**’ini rölenin bobinine uyacak şekilde ayarla. **Çalıştır**’a bas.

## hint:needs-relay

**Parçalar** çekmecesinden bir röleyi karta sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:coil1-not-to-plus

Rölenin C1 pini kırmızı telle aynı sütunda olmalı.

## hint:coil2-not-to-minus

Rölenin C2 pini siyah telle aynı sütunda olmalı.

## hint:com-not-to-plus

Rölenin COM pini kırmızı telle aynı sütunda olmalı.

## hint:no-not-to-lamp

Rölenin NO pini, direncin boştaki bacağıyla aynı sütunda olmalı.

## hint:coil-current

Bobin akımı henüz doğru değil.

## hint:coil-weak

Bobinden neredeyse hiç akım geçmiyor. Bobin kırmızı ve siyah tellerin arasında mı?

## hint:lamp-current

LED akımı henüz doğru değil.

## hint:lamp-dark

LED karanlık, yani röle çevirmedi. **DC besleme**’nin gerilimini rölenin bobinine uyacak şekilde ayarla.

## deeper:coil-voltages

Bir rölenin bobini bir direnç gibi çalışır. 5 V’luk bir röle bobini yaklaşık 70 Ω’dur, yani 5 V’ta yaklaşık 70 mA çeker. 12 V’luk bobin yaklaşık 400 Ω’dur ve 30 mA çeker. 24 V’luk bobin yaklaşık 1600 Ω’dur ve 15 mA çeker. Bir röle çekmek için bobin geriliminin yaklaşık dörtte üçüne ihtiyaç duyar ve yaklaşık onda birinde bırakır.
