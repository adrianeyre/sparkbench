<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Odbiornik 433 MHz** to słuchająca połowa łącza radiowego 433 MHz. Gdy nadajnik 433 MHz na tej samej częstotliwości nadaje, odbiornik kopiuje jego impulsy na swój pin DATA, więc płytka odbierająca widzi te same stany HIGH i LOW, które zrobiła płytka nadająca.

To długa zielona płytka z czterema pinami: VCC, DATA, DATA i GND (oba piny DATA są połączone). Potrzebuje 5 V: poniżej około 4,5 V nic nie słyszy. Zielona cewka z mosiężnym rdzeniem go stroi, a układ LM358 zamienia słaby sygnał radiowy w czyste poziomy logiczne. Pomaga przewód o długości 17 cm w otworze ANT.

Gdy nic nie nadaje, odbiornik podkręca wzmocnienie na maksimum, a DATA trzeszczy przypadkowym szumem. Dlatego Program używa biblioteki RadioHead (`RH_ASK`): czeka ona na wzór startowy, dekoduje wiadomość i sprawdza sumę, więc szum jest pomijany. Nadajnik i odbiornik muszą używać tej samej prędkości, na przykład 2000 bitów na sekundę. Nadaje się do dzwonków do drzwi, pilotów i nadajników czujników.
