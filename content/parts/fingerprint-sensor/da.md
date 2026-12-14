<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **optisk fingeraftrykslæser** fotograferer en finger gennem et glasprisme og gør rillerne til en skabelon, den kan sammenligne med. Den gemmer op til 127 skabeloner i sin egen hukommelse og taler med et board over seriel ved 57600 baud, i de pakker, som Adafruit Fingerprint-biblioteket sender.

Dens ledninger er V+ (3,6–6 V), TX, RX, GND, WAKEUP og 3.3VT. Kryds de serielle linjer: boardets TX til læserens RX og læserens TX til boardets RX. WAKEUP går høj, mens en finger ligger på glasset. I denne simulator starter dens hukommelse med to fingre registreret: A som nr. 1 og B som nr. 2.

Vælg **Finger på glasset** under en kørsel: ingen finger, A, B eller C, en fremmed, indtil et program registrerer den ved at læse den to gange og gemme modellen.
