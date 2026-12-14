## title

Inkubator na 37 °C

## summary

Jajka muszą mieć 37 °C, żeby się wykluć. Termostat trzyma małą grzałkę dokładnie tam.

## overview

Kura siedzi na jajkach, żeby utrzymać je w około 37 °C. **Inkubator** robi to samo z grzałką i termostatem.

Grzałka jest mała: tylko 100 W. Sama nagrzałaby pudełko do 60 °C, o wiele za gorąco. Termostat wyłącza ją tuż powyżej 37 °C i włącza znów tuż poniżej.

Histereza termostatu też jest mała, 1 °C, więc jajka zostają w granicach stopnia od 37 °C.

## components

- **Sieć elektryczna**: 230 V prądu przemiennego.
- **Termostat**: ustawiony na 37 °C, z histerezą 1 °C.
- **Grzałka**: 100 W. Szybko się nagrzewa, a potem termostat ją trzyma.

## circuit

Naciśnij **Uruchom** i zaznacz grzałkę. Nagrzewa się do 37 °C i potem zostaje blisko.

Zaznacz termostat i patrz, jak jego styki się otwierają i zamykają. Za każdym otwarciem grzałka trochę stygnie. Za każdym zamknięciem znów się nagrzewa.

Zwiększ **Histereza** termostatu. Temperatura waha się bardziej, ale termostat klika rzadziej.

## maths

Termostat trzyma grzałkę między:

$$ T_low = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

$$ T_high = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

Grzałka ma {{ heater.power : W }}. Jest włączona tylko przez część każdego cyklu, więc średnia moc jest mniejsza.

## deeper:duty-cycle

Część czasu, w której grzałka jest włączona, to współczynnik wypełnienia. Przy 37 °C grzeje się w stronę 60 °C, ale stygnie w stronę 20 °C, więc jest włączona przez około 17 części z 40: mniej więcej 40 % czasu. Średnia moc to wtedy około 40 W. Lepsze inkubatory używają regulatora proporcjonalnego, który płynnie zmienia moc zamiast klikać.
