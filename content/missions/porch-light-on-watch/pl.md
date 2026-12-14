## title

Lampa na ganek, która czuwa

## summary

Podłącz czujnik ruchu do lampy, żeby zapalała się, gdy ktoś się poruszy.

## complete

Czujnik ruchu zapalał lampę, dopóki widział ruch, potem utrzymał ją przez czas podtrzymania i puścił. Nigdy nie pracuj przy prawdziwym napięciu sieciowym: to jest symulacja.

## step:wire-the-pir

Dodaj **Czujnik ruchu**. Połącz L zasilania z jego **L**, a jego **Lout** z L lampy.

## step:someone-moves

Wciśnij **Uruchom**. Zaznacz czujnik ruchu i włącz jego **Ruch**. Lampa zapala się.

## step:they-leave

Wyłącz ruch. Lampa pozostaje zapalona przez czas podtrzymania 2 sekund, a potem gaśnie.

## tip:wire-the-pir

Czujnik ruchu idzie w przewód fazowy, tak jak wyłącznik ścienny.

## tip:someone-moves

Najpierw wciśnij Uruchom. Potem włącz ruch czujnika ruchu.

## tip:they-leave

Wyłącz ruch i pozwól obwodowi działać przez kilka sekund.

## hint:pir-live

Połącz L zasilania z L czujnika ruchu.

## hint:pir-lamp

Połącz Lout czujnika ruchu z L lampy.

## hint:lamp-dark

Lampa nie świeci. Czy obwód działa i czy ruch jest włączony?

## hint:lamp-still-lit

Lampa nadal świeci. Wyłącz ruch i pozwól dalej działać.

## deeper:hold-time

Czujnik PIR widzi zmiany ciepła, gdy ktoś się porusza. Osoba stojąca nieruchomo może zniknąć z jego pola widzenia, więc przełącznik utrzymuje światło jeszcze przez jakiś czas po ostatnim ruchu. W prawdziwych można ustawić ten czas.
