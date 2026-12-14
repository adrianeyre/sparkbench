<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Zasilacz wysokiego napięcia do lamp nixie** to mała przetwornica podwyższająca. Bierze od 9 do 16 V ze zwykłego zasilacza i zamienia je na około **170 V** prądu stałego, których lampy nixie potrzebują, żeby świecić. Mały potencjometr montażowy ustawia wyjście między 140 a 200 V.

Podłącz VIN i GND do zasilacza 12 V, a HV do rezystora anodowego lampy. Wejście pobiera więcej prądu, niż daje wyjście, bo przetwornica podnosi napięcie: moc wejściowa to moc wyjściowa plus odrobina straconej jako ciepło.

Może dać tylko kilka miliamperów, ale to aż nadto dla rzędu lamp.

**Bezpieczeństwo:** 170 V może dać bolesny, niebezpieczny wstrząs, a jego kondensator zostaje naładowany jeszcze przez chwilę po wyłączeniu. W prawdziwym życiu nigdy nie dotykaj pinu HV, gdy jest zasilany.

Używa się go do zasilania lamp nixie.
