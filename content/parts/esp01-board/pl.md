<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Moduł typu ESP-01** to maleńka płytka, która jest niewiele więcej niż układem Wi-Fi ESP8266, jego pamięcią flash i anteną wydrukowaną w miedzi. Pracuje na 3,3 V i ma tylko osiem pinów w dwóch rzędach: 3,3 V, GND, RST, CH_PD, TX, RX, GPIO 0 i GPIO 2.

Nie ma gniazda USB, stabilizatora napięcia ani własnego obwodu resetu. Połącz CH_PD (włączenie układu) z 3,3 V, bo inaczej nigdy nie wystartuje, i nigdy nie dawaj mu 5 V. Niebieska dioda LED jest na pinie TX i świeci, gdy ten pin jest w stanie LOW. Dwa rzędy pinów tak blisko siebie nie pasują do płytki stykowej, więc moduł leży na Stanowisku, a Ty łączysz każdy pin osobno.

Używaj go, żeby dodać Wi-Fi do małego urządzenia: przycisk na GPIO 0 albo dioda LED na GPIO 2, która melduje do sieci, zaprogramowane w C. W Sparkbench sieć jest udawana, wewnątrz Twojej przeglądarki.
