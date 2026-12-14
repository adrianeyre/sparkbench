## title

Wybierz przerzutnik JK

## summary

Gdy J i K są w stanie wysokim, przerzutnik JK zmienia stan przy każdym zboczu zegara.

## complete

Każde stuknięcie przełączało diodę LED: włączona, wyłączona, znowu włączona. Gdy J i K są oba wysokie, przerzutnik JK się przełącza. 74HCT112 i 74LS112 mają po dwa takie przerzutniki.

## step:add-chip

**Przycisk** jest gotowy do roli zegara. Dodaj układ **przerzutnika JK** w poprzek przerwy pośrodku, obok niego. Pasuje któryś z dwóch: 74HCT112 albo 74LS112.

## step:add-led

Dodaj **rezystor** 330 Ω i czerwoną **diodę LED** od wyjścia Q do strony −. Naciśnij **Uruchom**. Stuknij przycisk raz, używając **Wciśnij i przytrzymaj**. Dioda LED się zapala. Stuknij ponownie, a zgaśnie.

## hint:needs-chip

Przeciągnij układ przerzutnika JK z szuflady **Części** do przerwy pośrodku.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:needs-led

Przeciągnij diodę LED z szuflady **Części**.

## hint:did-not-toggle

Dioda LED nie świeci. Stuknij przycisk zegara raz i puść. Ten układ przełącza się, gdy zegar opada, czyli przy puszczeniu.

## deeper:toggle

Przerzutnik JK ma dwa wejścia sterujące. J=1, K=0 ustawia Q na wysoki. J=0, K=1 ustawia go na niski. J=1, K=1 **przełącza** go. Ten układ reaguje, gdy zegar opada ze stanu wysokiego do niskiego.
