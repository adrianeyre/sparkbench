<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Moduł IRF520** to tranzystor MOSFET na małej płytce. Przełącza silnik, lampę albo taśmę LED.

Połącz SIG z pinem płytki, a GND z GND. Podłącz zasilanie do VIN i GND, a obciążenie do V+ i V−.

IRF520 potrzebuje około 5 V na SIG, żeby włączyć się w pełni. Z płytki 3,3 V ledwo się włącza: płynie tylko kilka miliamperów, a silnik prawie się nie rusza. Do płytki 3,3 V użyj zamiast niego tranzystora MOSFET sterowanego poziomem logicznym.

Jego dioda LED pokazuje, kiedy SIG jest włączony.
