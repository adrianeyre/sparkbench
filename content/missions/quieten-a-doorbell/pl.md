## title

Wyciszanie dzwonka do drzwi

## summary

Wstaw kondensator bezpieczeństwa X2 równolegle do strony 12 V transformatora dzwonka.

## complete

Kondensator X2 siedzi równolegle do strony 12 V transformatora. Przepuszcza tylko kilka miliamperów, więc dzwonek się nie zmienia. Prawdziwe pochłaniają zakłócenia elektryczne. Nigdy nie pracuj na prawdziwej sieci: to jest symulacja.

## step:add-the-capacitor

Dodaj **kondensator bezpieczeństwa X2** na płytce prototypowej. Połącz jedną nóżkę z S1 transformatora, a drugą z jego S2. Ustaw jego pojemność na 1 µF.

## step:run-it

Naciśnij **Uruchom**. Dzwonek wciąga jak przedtem. Przez kondensator płynie też mały prąd.

## tip:add-the-capacitor

Poprowadź przewód od transformatora do otworu w tej samej kolumnie co każda nóżka kondensatora.

## tip:run-it

Naciśnij Uruchom i pozwól pracować.

## hint:no-capacitor

Dodaj kondensator bezpieczeństwa X2 na płytce prototypowej i ustaw go na 1 µF.

## hint:across-secondary

Połącz jedną nóżkę z S1 transformatora, a drugą z jego S2.

## hint:bell-silent

Cewka nie pobiera prądu. Czy obwód pracuje?

## hint:capacitor-idle

Kondensator jeszcze nie przewodzi prądu. Sprawdź jego Przewody, a potem uruchom.

## deeper:x2-rating

Kondensatory X2 są zrobione tak, by bezpiecznie ulegać awarii w sieci: jeśli któryś zostanie przebity, otwiera się zamiast zapalić. Mają napięcie znamionowe 275 V AC. Tutaj siedzi na 12 V, gdzie kondensator 1 µF przepuszcza około 4 mA, bo prąd to 2π razy częstotliwość, razy pojemność, razy napięcie.
