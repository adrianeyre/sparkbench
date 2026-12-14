## title

Wybierz inwerter Schmitta

## summary

Dowolny inwerter Schmitta, rezystor i kondensator tworzą równy migacz.

## complete

Inwerter Schmitta robi zegar. Kondensator ładuje się przez rezystor, aż bramka się przerzuci, a potem rozładowuje przez niego, aż bramka przerzuci się z powrotem. 74HCT14, 74LS14 i CD40106 robią to wszystkie.

## step:add-chip

Żółta **dioda LED** czeka już na wyjściu bramki. Dodaj układ **inwerter Schmitta** w środkowej przerwie, przy diodzie. Pasuje każdy: 74HCT14, 74LS14 albo CD40106.

## step:add-timing

Dodaj **rezystor** 47 kΩ od wyjścia bramki z powrotem do jej wejścia. Potem dodaj **kondensator** 10 µF od wejścia do strony −, z nóżką + na wejściu. Naciśnij **Uruchom** i patrz, jak dioda miga.

## hint:needs-gate

Przeciągnij układ inwertera Schmitta z szuflady **Części** do środkowej przerwy.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń przewód, który je łączy.

## hint:needs-resistor

Przeciągnij rezystor z szuflady **Części**.

## hint:needs-capacitor

Przeciągnij kondensator z szuflady **Części**.

## hint:cap-not-on-input

Nóżka + kondensatora musi łączyć się z wejściem bramki (pin 1).

## hint:cap-minus

Nóżka − kondensatora musi łączyć się ze stroną −.

## hint:keep-running

Zostaw go uruchomionego na kilka sekund, żebyś zobaczył, jak miga.

## hint:never-on

Dioda jeszcze się nie zapaliła. Sprawdź, jak jest włożona, i czy układ ma zasilanie.

## hint:never-off

Dioda świeci cały czas. Czy kondensator jest ustawiony na 10 µF, a rezystor na 47 kΩ, i czy rezystor łączy wyjście z wejściem?

## deeper:hysteresis

Każda bramka Schmitta ma dwa poziomy przełączania, z przerwą między nimi. Ta przerwa powstrzymuje drgania wyjścia. Dzięki niej jedna bramka, jeden rezystor i jeden kondensator tworzą czysty rytm. Większe wartości dają wolniejsze miganie.
