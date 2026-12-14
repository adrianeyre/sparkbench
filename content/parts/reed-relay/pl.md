<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Przekaźnik kontaktronowy** to kontaktron w małej cewce, w obudowie układu z 8 wyprowadzeniami.

Daj 5 V na cewkę, od COIL+ (pin 1) do COIL− (pin 8), a jej pole magnetyczne przyciągnie do siebie blaszki i zamknie przełącznik między pinami 4 i 5. Obie strony są od siebie oddzielone, więc może przełączać osobny obwód.

Jego cewka potrzebuje tylko około 10 mA i ma w środku diodę, więc pin mikrokontrolera może sterować nią bezpośrednio. Jego styki mogą przewodzić do 0,5 A.
