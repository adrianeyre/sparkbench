## title

Wybierz bramkę NAND

## summary

Dowolny układ NAND utrzymuje diodę LED zapaloną, dopóki nie przytrzymasz obu przycisków.

## complete

NAND znaczy „nie AND”. To przeciwieństwo AND: dioda LED świeci, chyba że oba przyciski są przytrzymane. 74HCT00, 74LS00 i CD4011 działają tak samo.

## step:add-chip

Dwa **przyciski** i ich rezystory 10 kΩ są gotowe. Dodaj układ z **bramką NAND** nad środkowym rowkiem, przy przyciskach. Dowolny układ NAND się nada: 74HCT00, 74LS00 albo CD4011.

## step:add-led

Dodaj **rezystor** 330 Ω i zieloną diodę **LED** od wyjścia układu do strony −. Naciśnij **Uruchom**. Gdy nie trzymasz żadnego przycisku, dioda LED świeci. Przytrzymaj oba przyciski, a zgaśnie.

## hint:needs-gate

Przeciągnij układ z bramką z szuflady **Części** do środkowego rowka płytki.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:needs-led

Przeciągnij diodę LED z szuflady **Części**.

## hint:led-off-when-it-should-be-on

Dioda LED jest wyłączona. Sprawdź, czy układ ma zasilanie, czy siedzi tam, gdzie pokazuje przezroczysta podpowiedź, i czy dioda LED jest zwrócona właściwą stroną.

## deeper:universal

Z bramki NAND można zbudować każdą inną bramkę. Połącz oba wejścia jednej, a będziesz mieć bramkę NOT. Postaw NOT za NAND, a będziesz mieć AND. Dlatego producenci układów ją uwielbiają.
