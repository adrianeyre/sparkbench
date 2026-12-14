## title

Cztery klawisze, cztery lampki

## summary

Klawiatura 1×4 ma jeden wspólny przewód i po jednym przewodzie na każdy klawisz. Każdy klawisz zapala lampkę obok siebie.

## complete

Każdy klawisz zapalił swoją diodę LED. Wspólny przewód idzie do masy, a przewód każdego klawisza do pinu z podciąganiem. Naciśnięcie klawisza łączy jego pin z masą, więc pin odczytuje stan niski.

## step:start-board

**Płytka z mikrokontrolerem**, **klawiatura 1×4** i cztery diody LED są podłączone. Naciśnij **Uruchom**. Diody LED pozostają ciemne.

## step:press-key

Zaznacz **klawiaturę** i naciśnij klawisz **3**. Płytka wypisuje „Key 3”, a trzecia dioda LED się zapala.

## tip:start-board

Naciśnij **Uruchom**.

## tip:press-key

Zaznacz klawiaturę i naciśnij klawisz 3.

## hint:needs-keys

Brakuje klawiatury. Przeciągnij **klawiaturę membranową 1×4** z szuflady **Części** na stanowisko i połącz ją z płytką.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:led-lit-early

Dioda LED świeci, zanim naciśnięto jakikolwiek klawisz. Sprawdź przewody klawiatury.

## hint:key-not-seen

Płytka nie zauważyła klawisza. Naciśnij **Uruchom**, potem zaznacz klawiaturę i naciśnij klawisz **3**. Sprawdź pięć przewodów.

## deeper:pull-up

Piny płytki są ustawione na INPUT_PULLUP, co podciąga każdy z nich do 5 V dużym rezystorem wewnątrz układu. Naciśnięty klawisz łączy pin z masą, a masa wygrywa. Dlatego pin odczytuje stan **niski**, dopóki klawisz jest wciśnięty.
