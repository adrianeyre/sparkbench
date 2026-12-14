## title

Odczytaj napięcie baterii

## summary

Moduł czujnika napięcia zmniejsza napięcie baterii, żeby płytka 5 V mogła je odczytać. Dodaj ostrzeżenie o słabej baterii.

## complete

Twój kontroler baterii działa. Wewnątrz modułu dwa rezystory dzielą napięcie baterii przez pięć, więc 9 V staje się 1,8 V na pinie S, które płytka może odczytać na A0. Program mnoży przez pięć, żeby wypisać prawdziwe napięcie, i zapala diodę LED, gdy spadnie poniżej 7,5 V.

## step:add-led

**Moduł czujnika napięcia** jest już na Stanowisku, połączony z baterią i z pinem **A0** płytki. Dodaj czerwoną **diodę LED** i rezystor 220 Ω do ostrzeżenia. Rezystor idzie od pinu **D13** płytki do długiej nóżki diody. Krótka nóżka idzie obok czarnego przewodu. Naciśnij **Uruchom**. Bateria jest świeża, więc dioda pozostaje ciemna.

## step:flatten-the-battery

Zaznacz baterię i zmniejsz jej **Napięcie** do 6 V, jakby się wyczerpywała. Płytka wypisuje nowe napięcie, a dioda zapala się.

## tip:flatten-the-battery

Zaznacz baterię, a potem zmniejszaj jej ustawienie **Napięcie**, gdy obwód działa.

## hint:needs-led

Przeciągnij **diodę LED** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń przewód, który je łączy.

## hint:s-not-on-a0

Przewód S modułu musi dochodzić do pinu **A0** płytki. Jest już podłączony: nie przesuwaj go.

## hint:led-not-on-d13

Rezystor i dioda muszą tworzyć łańcuch od pinu **D13** płytki do czarnego przewodu. Długa nóżka diody jest skierowana do rezystora.

## hint:led-dark

Dioda świeci, ale bateria jest świeża. Sprawdź nóżki diody.

## hint:led-lit-early

Dioda świeci, ale bateria jest świeża. Sprawdź nóżki diody.

## hint:no-reading

Płytka nie wypisała żadnego napięcia. Naciśnij **Uruchom** i chwilę poczekaj.

## hint:led-lit

Prąd diody nie jest jeszcze dobry.

## hint:battery-still-good

Dioda jest ciemna. Zaznacz baterię i zmniejsz jej **Napięcie** poniżej 7,5 V.

## deeper:divide-by-five

Dwa rezystory modułu mają 30 kΩ i 7,5 kΩ. Mały bierze jedną piątą napięcia. Do 25 V daje do 5 V na S, więc moduł odczytuje do 25 V na płytce 5 V. Nigdy nie łącz + baterii bezpośrednio z pinem płytki.
