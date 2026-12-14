## title

Wybierz bramkę z trzema wejściami

## summary

Bramka AND z trzema wejściami zapala diodę LED tylko wtedy, gdy wszystkie trzy przyciski są przytrzymane.

## complete

AND z 3 wejściami potrzebuje wszystkich trzech przycisków. Przytrzymaj tylko dwa, a dioda LED zostanie ciemna. 74HC10 (NAND) i 74HC27 (NOR) też mają trzy wejścia, ale odpowiadają inaczej.

## step:add-chip

Trzy **przyciski** i ich rezystory 10 kΩ są gotowe. Dodaj układ bramki z trzema wejściami nad środkową przerwą. Ta misja używa bramki AND, czyli 74HC11. 74HC10 i 74HC27 są w tej samej grupie.

## step:add-led

Dodaj **rezystor** 330 Ω i zieloną **diodę LED** od wyjścia układu do strony −. Wciśnij **Uruchom** i przytrzymaj wszystkie trzy przyciski. Dioda LED zapala się.

## hint:needs-gate

Przeciągnij układ bramki z 3 wejściami z szuflady **Części** na środkową przerwę.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń przewód, który je łączy.

## hint:needs-led

Przeciągnij diodę LED z szuflady **Części**.

## hint:led-off-when-it-should-be-on

Dioda LED jest wyłączona. Przytrzymaj wszystkie trzy przyciski i sprawdź, czy układ to bramka AND (74HC11).

## deeper:wider

Bramka z większą liczbą wejść po prostu zadaje więcej pytań. NAND z 3 wejściami ma stan niski tylko wtedy, gdy wszystkie trzy są w stanie wysokim. NOR z 3 wejściami ma stan wysoki tylko wtedy, gdy wszystkie trzy są w stanie niskim.
