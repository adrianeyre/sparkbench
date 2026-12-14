## title

Ciepła woda na rano

## summary

Wyłącznik czasowy włącza bojler w nocy, żeby woda była gorąca, gdy się obudzisz.

## overview

Wiele domów grzeje wodę w zbiorniku z **grzałką zanurzeniową**: dużą grzałką, która siedzi w wodzie.

Prąd w nocy może być tańszy. Więc **wyłącznik czasowy** włącza bojler późno w nocy i wyłącza go przed ranem. Zbiornik trzyma wodę gorącą, aż będzie potrzebna.

Wyłącznik czasowy to zegar ze stykami. Zamyka je o **godzinie włączenia** i otwiera o **godzinie wyłączenia**, codziennie.

## components

- **Sieć elektryczna**: 230 V prądu przemiennego.
- **Wyłącznik czasowy**: włącza po 5 sekundach, wyłącza po 25 sekundach.
- **Grzałka**: 3000 W, jak grzałka zanurzeniowa. Grzeje wodę do 80 °C.

## circuit

Naciśnij **Uruchom**. Zegar symulacji startuje o północy. Tutaj każda sekunda oznacza dużo dłuższy czas w prawdziwej nocy.

Przez pierwsze 5 sekund woda zostaje zimna. Potem wyłącznik czasowy się zamyka i woda robi się gorąca. Po 25 sekundach się otwiera i woda powoli stygnie.

Zaznacz wyłącznik czasowy i zmień jego godziny **Włącza o** i **Wyłącza o**.

## maths

Bojler jest włączony przez:

$$ t_on = {{ timer.offTime - timer.onTime : s }} $$

Bojler 3000 W pobiera 3 kW. W energii to 3 kWh za każdą godzinę pracy:

$$ E = P × t $$

## deeper:off-peak

Taryfy nocne liczą mniej za prąd zużyty w nocy, gdy zapotrzebowanie jest małe. Wyłącznik czasowy często ustawia się na kilka godzin przed świtem. Dobrze ocieplony zbiornik traci tylko kilka stopni dziennie, więc woda nagrzana o 4 rano jest gorąca jeszcze wieczorem. Wiele zbiorników ma też termostat, który wyłącza grzałkę, gdy woda ma około 60 °C.
