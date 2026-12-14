## title

Pisanie na klawiaturze

## summary

Klawiatura 4×4 to szesnaście klawiszy w siatce. Płytka skanuje wiersze i kolumny, żeby znaleźć klawisz, który wcisnąłeś.

## complete

Płytka zobaczyła twój klawisz i wypisała jego napis. Klawiatura 4×4 ma 8 przewodów, nie 16. Każdy klawisz łączy jeden przewód wiersza z jednym przewodem kolumny. Płytka ustawia kolumny w stan niski jedna po drugiej i szuka wiersza, który przechodzi w stan niski razem z nią.

## step:start-board

**Mikrokontroler**, **klawiatura 4×4** i zielona dioda LED są połączone. Naciśnij **Uruchom** i otwórz **Monitor szeregowy**. Płytka mówi “Press a key.”

## step:press-key

Zaznacz **klawiaturę** i naciśnij klawisz **5**. Płytka wypisuje “Key: 5”.

## tip:start-board

Naciśnij **Uruchom** i otwórz **Monitor szeregowy**.

## tip:press-key

Zaznacz klawiaturę i naciśnij klawisz 5.

## hint:needs-keypad

Brakuje klawiatury. Przeciągnij **klawiaturę 4×4** z szuflady **Części** na stanowisko i podłącz ją do płytki.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:program-silent

Naciśnij **Uruchom** i poczekaj chwilę, aż płytka uruchomi swój Program.

## hint:key-not-seen

Płytka nie zobaczyła klawisza. Naciśnij **Uruchom**, potem zaznacz klawiaturę i naciśnij klawisz **5**. Sprawdź osiem przewodów.

## deeper:scanning

Szesnaście klawiszy na szesnastu pinach zajęłoby małą płytkę. Siatka potrzebuje tylko wierszy plus kolumn: 4 + 4 = 8 pinów. Biblioteka Keypad ustawia jedną kolumnę w stan niski naraz. Jeśli wiersz też odczytuje stan niski, klawisz na ich skrzyżowaniu jest wciśnięty. Klawiatura 3×4, jak w telefonie, używa tej samej sztuczki z 7 przewodami.
