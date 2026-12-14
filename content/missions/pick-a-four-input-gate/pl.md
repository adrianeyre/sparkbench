## title

Wybierz bramkę z czterema wejściami

## summary

Bramka AND z czterema wejściami zapala diodę LED tylko wtedy, gdy wszystkie cztery przełączniki są włączone.

## complete

Bramka AND z 4 wejściami potrzebuje wszystkich czterech przełączników włączonych. Bramki z czterema wejściami są dostępne jako AND, NAND, OR i NOR w seriach 74HC i CD4000.

## step:add-chip

**Przełącznik DIP** z czterema przełącznikami jest gotowy, wszystkie włączone. Dodaj układ z bramką z czterema wejściami nad środkowym rowkiem. Ta Misja używa bramki AND, czyli 74HC21. CD4082 to ta sama bramka w serii 4000.

## step:add-led

Dodaj **rezystor** 330 Ω i zieloną diodę **LED** od wyjścia układu do strony −. Naciśnij **Uruchom**. Wszystkie cztery wejścia są w stanie wysokim, więc dioda LED świeci.

## hint:needs-gate

Przeciągnij układ z bramką z 4 wejściami z szuflady **Części** do środkowego rowka.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:needs-led

Przeciągnij diodę LED z szuflady **Części**.

## hint:led-off-when-it-should-be-on

Dioda LED jest wyłączona. Sprawdź, czy wszystkie cztery przełączniki są włączone i czy układ to bramka AND (74HC21).

## deeper:unused

Bramka z 4 wejściami nie ma wolnych wejść: wszystkie cztery muszą być ustawione. W prawdziwym układzie niepodłączone wejście może łapać zakłócenia. Zawsze trzymaj każde wejście w stanie wysokim lub niskim.
