<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DRV8833** to mała płytka z dwoma mostkami H. Może napędzać dwa małe silniki DC albo jeden silnik krokowy, od 2,7 V do 10,8 V.

Każdy silnik ma dwa wejścia. Jedno w stanie wysokim, a drugie w niskim kręci silnikiem w jedną stronę. Zamień je, a będzie się kręcił w drugą. Oba w stanie niskim pozwalają mu się swobodnie toczyć, a oba w wysokim go hamują.

Żeby ustawić prędkość, wyślij PWM na jedno wejście, a drugie trzymaj w stanie niskim.

EEP musi być w stanie wysokim, bo inaczej układ śpi. Każde wyjście daje do około 1,5 A.
