<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC283** dodaje dwie liczby 4-bitowe. Podaj jedną na A0 do A3, a drugą na B0 do B3.

Suma wychodzi na S0 do S3, w systemie dwójkowym. Jeśli suma jest większa niż 15, COUT przechodzi w stan wysoki. To przeniesienie, warte 16.

CIN dodaje jeszcze jeden. Połącz COUT jednego układu z CIN następnego, żeby dodawać większe liczby.

Działa od 2 V do 6 V. Jeśli nie używasz CIN, podłącz go do −.
