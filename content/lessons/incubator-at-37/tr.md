## title

37 °C’de bir kuluçka makinesi

## summary

Yumurtaların çıkması için 37 °C’de kalmaları gerekir. Bir termostat, küçük bir rezistansı tam orada tutar.

## overview

Tavuk yumurtalarının üzerine oturup onları yaklaşık 37 °C’de tutar. **Kuluçka makinesi** aynı işi bir ısıtıcı rezistans ve bir termostatla yapar.

Rezistans küçüktür: yalnızca 100 W. Tek başına kutuyu 60 °C’ye kadar ısıtırdı, bu çok fazla. Termostat onu 37 °C’nin biraz üstünde kapatır ve biraz altında yeniden açar.

Termostatın anahtarlama aralığı da küçüktür, 1 °C, bu yüzden yumurtalar 37 °C’den en fazla bir derece uzaklaşır.

## components

- **Şebeke**: 230 V alternatif akım.
- **Termostat**: 1 °C anahtarlama aralığıyla 37 °C’ye ayarlı.
- **Isıtıcı rezistans**: 100 W. Hızla ısınır, sonra termostat onu tutar.

## circuit

**Çalıştır** düğmesine bas ve ısıtıcı rezistansı seç. 37 °C’ye kadar ısınır ve sonra ona yakın kalır.

Termostatı seç ve kontaklarının açılıp kapanışını izle. Her açılışta rezistans biraz soğur. Her kapanışta yeniden ısınır.

Termostatın **Anahtarlama aralığı** değerini büyüt. Sıcaklık daha çok salınır, ama daha seyrek tıklar.

## maths

Termostat rezistansı şu değerler arasında tutar:

$$ T_low = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

$$ T_high = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

Rezistans {{ heater.power : W }}. Her döngünün yalnızca bir kısmında açıktır, bu yüzden ortalama güç daha düşüktür.

## deeper:duty-cycle

Rezistansın açık kaldığı zaman oranına görev döngüsü denir. 37 °C civarında 60 °C’ye doğru ısınır ama 20 °C’ye doğru soğur, bu yüzden 40 parçanın yaklaşık 17’sinde açıktır: zamanın yaklaşık % 40’ı. Ortalama güç de yaklaşık 40 W olur. Daha iyi kuluçka makineleri, tık tık açıp kapamak yerine gücü yumuşakça ayarlayan oransal bir denetleyici kullanır.
