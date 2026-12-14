<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Moduł joysticka** to drążek na kciuk na małej płytce. Pod drążkiem są dwa potencjometry 10 kΩ. Jeden jest do lewo i prawo, na VRx. Drugi do dół i góra, na VRy.

Gdy drążek jest pośrodku, każde wyjście ma połowę napięcia zasilania, więc analogRead daje około 512. Wychyl go do końca, a odczyt zbliży się do 0 albo do 1023.

Wciśnij drążek, żeby połączyć SW z GND. SW nie ma podciągnięcia, więc użyj INPUT_PULLUP.

Na Stanowisku przeciągnij drążek podczas Uruchomienia. Puść, a wróci na środek.
