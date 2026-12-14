## title

Odczyt prądu silnika za pomocą ACS712

## summary

ACS712 przewodzi prąd obciążenia i daje napięcie, które za nim podąża. Płytka odczytuje to napięcie i wylicza prąd.

## complete

Twój miernik prądu działa. Cały prąd silnika płynie przez ACS712. Jego pin OUT spoczywa na połowie zasilania, 2,5 V, i przesuwa się o 185 mV na każdy amper. Płytka odczytuje OUT na pinie A0 i wylicza miliampery.

## step:add-motor

**Czujnik prądu ACS712** jest już na Stanowisku, połączony z płytką. Jego IP+ jest na czerwonym przewodzie, a IP− czeka na obciążenie. Dodaj **silnik DC**. Jego nóżka + idzie do kolumny, w której kończy się przewód IP− układu ACS712. Jego nóżka − idzie obok czarnego przewodu.

## step:run-motor

Naciśnij **Uruchom** i otwórz **Monitor szeregowy**. Silnik rusza, a płytka wypisuje jego prąd w miliamperach.

## tip:run-motor

Naciśnij **Uruchom** i otwórz **Monitor szeregowy**.

## hint:needs-motor

Przeciągnij **silnik DC** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń przewód, który je łączy.

## hint:motor-not-on-ipm

Nóżka + silnika musi być w tej samej kolumnie co koniec przewodu IP− układu ACS712.

## hint:motor-not-to-minus

Nóżka − silnika musi być w tej samej kolumnie co czarny przewód.

## hint:out-not-on-a0

Przewód OUT układu ACS712 musi dochodzić do pinu **A0** płytki. Jest już podłączony: nie przesuwaj go.

## hint:no-reading

Płytka nie wypisała żadnego odczytu. Naciśnij **Uruchom** i sprawdź, czy silnik jest na miejscu.

## hint:motor-turns

Prąd silnika nie jest jeszcze dobry.

## hint:motor-not-fed

Do silnika nie dociera prąd. Sprawdź, czy obie jego nóżki są w dobrych kolumnach.

## deeper:half-supply

Czujnik może mierzyć prąd w obie strony, więc zerowy prąd leży pośrodku jego zakresu: 2,5 V. Element 5 A przesuwa się o 185 mV na amper, od około 1,6 V przy −5 A do 3,4 V przy +5 A. Płytka z 10-bitowym przetwornikiem widzi kroki około 26 mA.
