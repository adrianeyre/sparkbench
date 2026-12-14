## title

Buzdolabı ısıyı nasıl taşır

## summary

Buzdolabı ısıyı dolabın dışına pompalar. Termostatı, içerisi fazla sıcak olduğu sürece pompayı çalıştırır.

## overview

Buzdolabı soğuk üretmez. **Isıyı taşır**. Bir pompa, yani **kompresör**, özel bir gazı borulardan oluşan bir döngüde dolaştırır.

Buzdolabının içinde gaz genleşir ve soğur, böylece ısı emer. Dışarıda, arkada, kompresör onu sıkıştırır ve gaz ısınır, böylece ısıyı bırakır. Buzdolabının arkasının sıcak olmasının nedeni budur.

**Klima** da aynı makinedir: ısıyı odandan dışarı taşır.

Buzdolabı termostatı, ısıtıcı termostatının tersi çalışır. **Fazla sıcak** olunca kapanır ki kompresör çalışsın, yeterince soğuk olunca açılır.

## components

- **Şebeke**: 230 V alternatif akım.
- **Termostat**: **İşlev** ayarı **Soğuk tut**, 4 °C’ye ayarlı. **Sıcaklık** değeri buzdolabının içindeki havadır.
- **Lamba**: kompresör çalışacağı sürece yanar.

## circuit

**Çalıştır** düğmesine bas. Buzdolabı hâlâ oda sıcaklığında, bu yüzden termostat kapalı ve lamba yanıyor: kompresör çalışıyor.

Termostatı seç ve **Sıcaklık** değerini 2 °C’ye kaydır. Kontaklar açılır ve lamba söner: kompresör durur. 6 °C’ye kaydırınca yeniden çalışır.

## maths

Termostat kompresörü şu sıcaklıkta çalıştırır:

$$ T_on = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

ve şu sıcaklıkta durdurur:

$$ T_off = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:heat-pumps

Buzdolabı bir ısı pompasıdır. Isıyı taşımak, üretmekten daha az enerji ister: iyi bir ısı pompası her joule elektrik için 3 ya da 4 joule ısı taşır. Ters çevrildiğinde aynı makine, dışarıdaki soğuk havadan ya da topraktan ısı alarak bir evi ısıtabilir. Bu orana COP, performans katsayısı denir.
