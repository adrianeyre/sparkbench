<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Optyczny czytnik linii papilarnych** fotografuje palec przez szklany pryzmat i zamienia linie w szablon, który potrafi porównać. Przechowuje do 127 szablonów we własnej pamięci i rozmawia z płytką przez port szeregowy z prędkością 57600 bodów, w pakietach, które wysyła biblioteka Adafruit Fingerprint.

Jego przewody to V+ (3,6–6 V), TX, RX, GND, WAKEUP i 3.3VT. Skrzyżuj linie szeregowe: TX płytki do RX czytnika, a TX czytnika do RX płytki. WAKEUP przechodzi w stan wysoki, gdy palec leży na szkle. W tym symulatorze jego pamięć zaczyna z dwoma zapisanymi palcami: A jako #1 i B jako #2.

Wybierz **Palec na szybce** podczas Uruchomienia: brak palca, A, B albo C, nieznajomy, dopóki Program go nie zapisze, odczytując go dwa razy i zachowując model.
