## title

Wybierz bramkę NOR

## summary

Każdy układ NOR utrzymuje diodę LED zapaloną, dopóki nie przytrzymasz któregoś przycisku.

## complete

NOR znaczy „nie OR”. Dioda LED świeci tylko wtedy, gdy żaden przycisk nie jest przytrzymany. 74HCT02 i CD4001 robią to samo, chociaż ich piny są w różnych miejscach.

## step:add-chip

Dwa **przyciski** i ich rezystory 10 kΩ są gotowe. Dodaj układ **bramki NOR** nad środkową przerwą, przy przyciskach. Każdy układ NOR się nada: 74HCT02 albo CD4001.

## step:add-led

Dodaj **rezystor** 330 Ω i zieloną **diodę LED** od wyjścia układu do strony −. Wciśnij **Uruchom**. Gdy żaden przycisk nie jest przytrzymany, dioda LED świeci. Przytrzymaj któryś z przycisków, a zgaśnie.

## hint:needs-gate

Przeciągnij układ bramki z szuflady **Części** na środkową przerwę płytki.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń przewód, który je łączy.

## hint:needs-led

Przeciągnij diodę LED z szuflady **Części**.

## hint:led-off-when-it-should-be-on

Dioda LED jest wyłączona. Sprawdź, czy układ ma zasilanie, czy siedzi tam, gdzie pokazuje podpowiedź-duch, i czy dioda LED jest włożona w dobrą stronę.

## deeper:pins

74HCT02 ma wyjście na początku, na pinie 1. CD4001 ma wejścia na początku, na pinach 1 i 2. Zawsze czytaj kartę katalogową układu, który trzymasz w ręku. Nie zakładaj, że wszystkie bramki mają taki sam układ pinów.
