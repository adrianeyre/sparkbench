<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Sterownik silników krokowych DRV8825** działa jak A4988: impulsy na STEP przesuwają dwubiegunowy silnik krokowy, a DIR ustala kierunek. Przyjmuje do 45 V i potrafi podzielić każdy krok na 32 mikrokroki.

Własne zasilanie logiki robi z zasilania silnika, więc nie ma pinu VDD. M0, M1 i M2 wybierają wielkość mikrokroku, a pin FLT przechodzi w stan niski, jeśli układ się wyłączy.

Używa się go tam, gdzie silnik krokowy potrzebuje wyższego napięcia albo płynniejszego ruchu.
