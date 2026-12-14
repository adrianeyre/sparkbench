<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Płytka **BTS7960** to duży mostek H dla jednego dużego silnika DC. Wytrzymuje do 43 A i 27 V, dlatego ma radiator.

Ustaw R_EN i L_EN w stanie wysokim, żeby ją włączyć. Wyślij PWM na RPWM, żeby kręcić w jedną stronę, przy LPWM w stanie niskim. Wyślij PWM na LPWM, żeby kręcić w drugą stronę.

VCC to zasilanie logiki 5 V z płytki. B+ i B− przyjmują baterię silnika. M+ i M− idą do silnika.

Bez 5 V na VCC płytka nie robi zupełnie nic.
