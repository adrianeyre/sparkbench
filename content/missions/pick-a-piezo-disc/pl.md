## title

Wybierz tarczę piezo

## summary

Tarcza piezo potrzebuje prawie zerowego prądu. Układ czasowy 555 może sterować głośnikiem wysokotonowym piezo albo dużą tarczą piezo bez żadnego tranzystora.

## complete

Obie tarcze brzmią z wyjścia układu czasowego. Tarcza piezo to kryształ, który wygina się, gdy zmienia się napięcie, więc pobiera prawie zerowy prąd. Duża tarcza ma więcej kryształu i daje niższy, głośniejszy dźwięk niż głośnik wysokotonowy.

## step:add-piezo

Układ czasowy 555 jest gotowy. Dodaj **tarczę piezo** od wyjścia układu (pin 3) do szyny −. Dobrym początkiem jest **głośnik wysokotonowy piezo**. Naciśnij **Uruchom**.

## step:add-second

Dodaj **dużą tarczę piezo** obok pierwszej, z nóżkami w tych samych dwóch kolumnach. Obie tarcze dzielą sygnał układu czasowego. Naciśnij **Uruchom**.

## hint:needs-piezo

Przeciągnij **tarczę piezo**, na przykład głośnik wysokotonowy piezo, z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:piezo-not-on-output

Nóżka + tarczy musi być w tej samej kolumnie co pin 3 układu czasowego.

## hint:piezo-not-to-minus

Nóżka − tarczy musi iść do szyny −.

## hint:keep-running

Pozwól Obwodowi działać trochę dłużej.

## hint:no-sound

Tarcza nigdy nie dostaje wysokiego napięcia. Sprawdź, czy jest na pinie 3.

## hint:stuck-on

Napięcie tarczy nigdy nie spada. Sprawdź kondensator układu czasowego.

## hint:needs-second

Przeciągnij drugą **tarczę piezo** z szuflady **Części**.

## hint:discs-not-parallel

Obie tarcze muszą dzielić te same dwie kolumny.

## hint:second-not-to-minus

Nóżka − drugiej tarczy też musi sięgać szyny −.

## deeper:a-tiny-capacitor

Tarcza piezo działa jak mały kondensator, który się dodatkowo wygina. Duża tarcza ma około 60 nF, a głośnik wysokotonowy mniej. Układ 555 ładuje i rozładowuje tę pojemność, więc płynie tylko maleńki prąd. Dlatego tranzystor nie jest potrzebny.
