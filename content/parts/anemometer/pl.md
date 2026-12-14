<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Wiatromierz czaszowy** mierzy prędkość wiatru. Trzy czaszki na osi kręcą się na wietrze, a magnes na osi raz na obrót zwiera kontaktron. Kontaktron zwiera się raz na sekundę na każde 2,4 km/h wiatru.

Ma dwa przewody, A i B: dwa końce kontaktronu. Podłącz jeden do pinu płytki ustawionego jako INPUT_PULLUP, a drugi do GND; pin czyta LOW, gdy kontaktron jest zwarty (tutaj przez połowę każdego obrotu). Licz zbocza opadające przez kilka sekund, najlepiej przerwaniem: km/h = zwarcia na sekundę × 2,4.

Ustaw **Prędkość wiatru** podczas Uruchomienia. W stacji pogodowej stoi razem z wiatrowskazem i deszczomierzem.
