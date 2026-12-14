## title

Wybierz bramkę NAND Schmitta

## summary

Migacz z bramką NAND Schmitta, który działa tylko wtedy, gdy jego przełącznik jest włączony.

## complete

Przełącznik to wejście zezwalające bramki. Gdy jest włączony, NAND działa jak inwerter i migacz działa. Gdy jest wyłączony, wyjście pozostaje w stanie wysokim, a dioda LED pozostaje ciemna. 74HC132 i CD4093 działają tak samo.

## step:add-chip

**Przełącznik dźwigienkowy** i jego rezystor 10 kΩ są gotowe. Dodaj układ **bramka NAND Schmitta** w poprzek środkowej szczeliny, przy przełączniku. Obojętnie który: 74HC132 albo CD4093.

## step:add-timing

Dodaj **rezystor** 47 kΩ od wyjścia bramki do jej drugiego wejścia. Dodaj **kondensator** 10 µF od tego wejścia do strony −, z nóżką + na wejściu. Dodaj niebieską **diodę LED** i **rezystor** 330 Ω od strony + do wyjścia. Zaznacz przełącznik i zaznacz pole **Włącz przełącznik**. Naciśnij **Uruchom**.

## hint:needs-gate

Przeciągnij układ NAND Schmitta z szuflady **Części** do środkowej szczeliny.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:needs-resistor

Przeciągnij rezystory z szuflady **Części**.

## hint:needs-capacitor

Przeciągnij kondensator z szuflady **Części**.

## hint:needs-led

Przeciągnij diodę LED z szuflady **Części**.

## hint:keep-running

Pozwól mu działać kilka sekund, żebyś zobaczył, jak miga.

## hint:never-on

Dioda LED się nie zapaliła. Czy pole **Włącz przełącznik** jest zaznaczone i czy dioda LED jest skierowana we właściwą stronę?

## hint:never-off

Dioda LED świeci cały czas. Sprawdź, czy rezystor i kondensator mają ustawione 47 kΩ i 10 µF.

## deeper:enable

Bramka NAND z jednym wejściem utrzymywanym w stanie wysokim działa jak bramka NOT. Gdy to wejście jest niskie, wyjście zostaje na stałe wysokie. Drugie wejście jest więc **zezwoleniem**: pozwala zegarowi działać albo go zatrzymuje.
