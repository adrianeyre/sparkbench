## title

Wybierz bramkę AND

## summary

Dowolny układ AND zapala diodę LED tylko wtedy, gdy przytrzymasz oba przyciski.

## complete

Układ AND sprawdził oba przyciski. Przytrzymaj tylko jeden, a dioda LED zostanie ciemna. 74HCT08, 74LS08 i CD4081 robią tę samą robotę, więc każdy z nich by się sprawdził.

## step:add-chip

Dwa **przyciski** i ich rezystory 10 kΩ są gotowe. Dodaj układ z **bramką AND** nad środkowym rowkiem, przy przyciskach. Dowolny układ AND się nada: 74HCT08, 74LS08 albo CD4081.

## step:add-led

Dodaj **rezystor** 330 Ω i zieloną diodę **LED** od wyjścia układu do strony −. Naciśnij **Uruchom** i przytrzymaj oba przyciski za pomocą **Wciśnij i przytrzymaj**. Dioda LED świeci.

## hint:needs-gate

Przeciągnij układ z bramką z szuflady **Części** do środkowego rowka płytki.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:needs-led

Przeciągnij diodę LED z szuflady **Części**.

## hint:led-off-when-it-should-be-on

Dioda LED jest wyłączona. Sprawdź, czy układ ma zasilanie, czy siedzi tam, gdzie pokazuje przezroczysta podpowiedź, i czy dioda LED jest zwrócona właściwą stroną.

## deeper:many-chips

Ta sama robota występuje w kilku układach. **74HCT08** i **74LS08** to układy z serii 74 z dwóch różnych rodzin. **CD4081** to układ z serii 4000. Potrzebują nieco innych napięć zasilania i dają nieco inny poziom wysoki, ale w każdym są cztery bramki AND.
