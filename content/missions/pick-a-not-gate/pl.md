## title

Wybierz bramkę NOT

## summary

Każdy układ NOT zapala diodę LED, dopóki nie przytrzymasz przycisku.

## complete

Bramka NOT odwraca swoje wejście. Gdy przycisk jest puszczony, wejście jest niskie, więc wyjście jest wysokie i dioda LED się świeci. 74HCT04, 74LS04 i CD4069 robią to wszystkie, po sześć razy każdy.

## step:add-chip

**Przycisk** i jego rezystor 10 kΩ są gotowe. Dodaj układ **bramka NOT** nad środkową przerwą, przy przycisku. Każdy układ NOT się nada: 74HCT04, 74LS04 albo CD4069.

## step:add-led

Dodaj **rezystor** 330 Ω i czerwoną **diodę LED** od wyjścia układu do strony −. Naciśnij **Uruchom**. Przycisk jest puszczony, więc dioda LED świeci. Przytrzymaj przycisk, a zgaśnie.

## hint:needs-gate

Przeciągnij układ bramki NOT z szuflady **Części** do środkowej przerwy płytki.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:needs-led

Przeciągnij diodę LED z szuflady **Części**.

## hint:led-off-when-it-should-be-on

Dioda LED nie świeci. Sprawdź, czy układ ma zasilanie, czy siedzi tam, gdzie pokazuje podpowiedź-duch, i czy dioda LED jest odwrócona właściwą stroną.

## deeper:six

Układ z sześcioma inwerterami mieści sześć bramek NOT. Tutaj używamy tylko pierwszej. Pozostałe pięć stoi bezczynnie z niepodłączonymi wejściami.
