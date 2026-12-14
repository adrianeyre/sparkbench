## title

Wybierz bramkę XOR

## summary

Każdy układ XOR zapala diodę LED, gdy dwa przyciski są różne.

## complete

XOR znaczy „wyłączne LUB”. Dioda LED świeci, gdy przytrzymany jest dokładnie jeden przycisk. Jeśli przytrzymane są oba albo żaden, pozostaje ciemna. 74HCT86 i CD4070 działają tak samo.

## step:add-chip

Dwa **przyciski** i ich rezystory 10 kΩ są gotowe. Dodaj układ z **bramką XOR** nad środkowym rowkiem, przy przyciskach. Pasuje każdy układ XOR: 74HCT86 albo CD4070.

## step:add-led

Dodaj **rezystor** 330 Ω i zieloną **diodę LED** od wyjścia układu do strony −. Naciśnij **Uruchom** i przytrzymaj tylko pierwszy przycisk. Dioda LED świeci.

## hint:needs-gate

Przeciągnij układ bramki z szuflady **Części** do środkowego rowka płytki.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:needs-led

Przeciągnij diodę LED z szuflady **Części**.

## hint:led-off-when-it-should-be-on

Dioda LED nie świeci. Sprawdź, czy układ ma zasilanie, czy siedzi tam, gdzie pokazuje podpowiedź-duch, i czy dioda LED jest zwrócona w dobrą stronę.

## deeper:checking-bits

XOR mówi ci, kiedy dwa bity się różnią. Komputery używają go do dodawania bitów i do sprawdzania, czy dwie liczby są takie same: jeśli każde wyjście XOR jest niskie, liczby są równe.
