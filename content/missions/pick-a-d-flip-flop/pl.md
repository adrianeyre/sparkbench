## title

Wybierz przerzutnik D

## summary

Przerzutnik D kopiuje stan przełącznika tylko wtedy, gdy naciśniesz przycisk zegara, a potem go pamięta.

## complete

Przerzutnik D zapamiętał jeden bit. Przełącznik mówił, co zapisać, a przycisk zegara mówił kiedy. 74HCT74 i 74LS74 mają po dwa takie przerzutniki.

## step:add-chip

**Przełącznik dźwigienkowy** (włączony) i **przycisk** są gotowe. Dodaj układ **przerzutnik D** nad środkową przerwą, obok nich. Każdy się nada: 74HCT74 albo 74LS74, albo 74HC74.

## step:add-led

Dodaj **rezystor** 330 Ω i zieloną **diodę LED** od wyjścia Q do strony −. Naciśnij **Uruchom**. Stuknij przycisk, używając **Wciśnij i przytrzymaj**, i puść. Dioda LED zapala się i świeci dalej.

## hint:needs-chip

Przeciągnij układ przerzutnika D z szuflady **Części** na środkową przerwę.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:needs-led

Przeciągnij diodę LED z szuflady **Części**.

## hint:bit-not-stored

Dioda LED jest zgaszona. Czy przełącznik danych jest włączony? Stuknij raz przycisk zegara i puść.

## deeper:edge

Przerzutnik D kopiuje D do Q tylko w chwili, gdy zegar rośnie. W pozostałych chwilach ignoruje D. Tak trzyma bit.
