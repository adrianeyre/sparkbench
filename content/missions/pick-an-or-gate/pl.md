## title

Wybierz bramkę OR

## summary

Każdy układ OR zapala diodę LED, gdy przytrzymasz któryś z przycisków.

## complete

Układ OR zapala diodę LED, gdy któryś z przycisków jest przytrzymany. Tak działa dzwonek do drzwi z dwoma drzwiami. 74HCT32, 74LS32 i CD4071 dają te same odpowiedzi.

## step:add-chip

Dwa **przyciski** i ich rezystory 10 kΩ są gotowe. Dodaj układ **bramki OR** nad środkową przerwą, przy przyciskach. Każdy układ OR się nada: 74HCT32, 74LS32 albo CD4071.

## step:add-led

Dodaj **rezystor** 330 Ω i zieloną **diodę LED** od wyjścia układu do strony −. Wciśnij **Uruchom** i przytrzymaj tylko pierwszy przycisk. Dioda LED zapala się.

## hint:needs-gate

Przeciągnij układ bramki z szuflady **Części** na środkową przerwę płytki.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń przewód, który je łączy.

## hint:needs-led

Przeciągnij diodę LED z szuflady **Części**.

## hint:led-off-when-it-should-be-on

Dioda LED jest wyłączona. Sprawdź, czy układ ma zasilanie, czy siedzi tam, gdzie pokazuje podpowiedź-duch, i czy dioda LED jest włożona w dobrą stronę.

## deeper:truth-table

OR ma stan wysoki, gdy którekolwiek wejście jest w stanie wysokim:

- A niski, B niski: niski
- A wysoki, B niski: wysoki
- A niski, B wysoki: wysoki
- A wysoki, B wysoki: wysoki
