## title

Wybierz termistor

## summary

Rezystancja termistora NTC spada, gdy się nagrzewa. Włącz go w dzielnik i patrz, jak jego napięcie spada.

## complete

Twój termometr działa. W 25 °C termistor 4,7 kΩ jest równy rezystorowi nad nim, więc każdy bierze połowę z 5 V. Gdy nagrzeje się do 80 °C, jego rezystancja spada do około 600 Ω, więc bierze tylko niewielką część napięcia. Termistor 10 kΩ zrobiłby to samo z innym rezystorem.

## step:add-thermistor

Dodaj **termistor NTC** pod rezystorem 4,7 kΩ. Dowolny się nada: **Termistor**, **Termistor NTC (100 kΩ)** albo **Termistor NTC (4,7 kΩ)**. Jedna nóżka idzie przy rezystorze, a druga przy czarnym przewodzie. Naciśnij **Uruchom**. W 25 °C jest tak duży jak rezystor, więc środek ma około 2,5 V.

## step:warm-up

Zaznacz termistor i zwiększ **Temperatura** do 80 °C. Jego rezystancja spada, więc napięcie w środku spada poniżej 1 V.

## tip:warm-up

Zaznacz termistor, a potem przesuwaj **Temperatura** w górę, gdy Obwód działa.

## hint:needs-thermistor

Przeciągnij **termistor NTC** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:thermistor-not-at-top

Jedna nóżka termistora musi być w tej samej kolumnie co wolny koniec rezystora 4,7 kΩ.

## hint:thermistor-not-to-minus

Druga nóżka termistora musi być w tej samej kolumnie co czarny przewód.

## hint:mid-voltage

Napięcie w środku nie jest jeszcze właściwe. Sprawdź obie nóżki termistora.

## hint:mid-warm

Napięcie w środku nie jest jeszcze wystarczająco niskie.

## hint:still-cool

Napięcie w środku jest nadal wysokie. Zaznacz termistor i zwiększ **Temperatura** do 80 °C.

## deeper:beta-value

Rezystancja termistora podąża za krzywą wyznaczoną przez jego wartość **beta**. Dla termistora 4,7 kΩ beta wynosi około 3950 K. Termistor 100 kΩ ma beta około 4250 K. Nagrzewaj go, a rezystancja najpierw szybko spada, potem wolniej.
