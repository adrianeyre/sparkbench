## title

Toster, który wyrzuca grzanki

## summary

Wyłącznik odcinający wyłącza toster raz, gdy grzanka jest gotowa, i zostaje wyłączony.

## overview

Toster nie trzyma chleba w cieple. Grzeje go raz, przestaje i wyrzuca grzankę.

Więc jego wyłącznik to **odcięcie**, a nie zwykły termostat. Otwiera się raz, gdy jest dość gorąco, i zostaje otwarty. Nie zamyka się, gdy toster stygnie. Na następną kromkę musisz znów wcisnąć dźwignię.

Czajniki elektryczne działają tak samo. Para trafia w bimetalową tarczkę, która przeskakuje i wyłącza czajnik.

## components

- **Sieć elektryczna**: 230 V prądu przemiennego.
- **Termostat**: jego **Działanie** to **Wyłącz raz**, przy 150 °C.
- **Grzałka**: 1000 W. Sama doszłaby do 250 °C.

## circuit

Naciśnij **Uruchom** i zaznacz grzałkę. Szybko się nagrzewa.

Przy 150 °C odcięcie się otwiera. Grzałka zaczyna stygnąć, a odcięcie zostaje otwarte, nawet gdy znów jest zimna. Zaznacz termostat, żeby zobaczyć jego styki.

Naciśnij znów **Uruchom**, żeby zrobić następną kromkę.

## maths

Gdyby była cały czas włączona, grzałka doszłaby do {{ heater.maxTemperature : °C }}. Odcina przy {{ thermostat.setTemperature : °C }}. Zajmuje to:

$$ t = τ × ln((T_max − 20) / (T_max − T_cut)) $$

Przy czasie nagrzewania τ równym {{ heater.warmUpTime : s }} to około {{ heater.warmUpTime * 0.83 : s }}. Podnieś temperaturę ustawioną, żeby grzanka była bardziej przypieczona.

## deeper:real-toasters

Wiele prawdziwych tosterów używa timera, a nie termostatu. Mały kondensator ładuje się przez rezystor; gdy osiągnie pewne napięcie, elektromagnes zwalnia dźwignię i grzanka wyskakuje. Pokrętło przypieczenia zmienia rezystor, a więc czas. Stare tostery miały pasek bimetalowy z własną małą grzałką.
