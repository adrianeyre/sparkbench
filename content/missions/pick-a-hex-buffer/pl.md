## title

Wybierz sześciokrotny bufor

## summary

Sześciokrotny bufor zamienia napięcie z czujnika światła na wyraźny stan wysoki lub niski.

## complete

Bufor zamienił miękkie napięcie z czujnika światła na pewny stan wysoki lub niski. W świetle dziennym dioda LED świeci. CD4050 i 74HC4050 kopiują wejście na wyjście, sześciokrotnie.

## step:add-chip

Czujnik światła (**LDR**) i rezystor 10 kΩ tworzą napięcie, które zmienia się ze światłem. Dodaj układ **sześciokrotnego bufora** w poprzek przerwy pośrodku, przy czujniku. Pasuje któryś z dwóch: CD4050 albo 74HC4050.

## step:add-led

Dodaj **rezystor** 330 Ω i żółtą **diodę LED** od wyjścia układu do strony −. Naciśnij **Uruchom**. Jest jasno, więc dioda LED świeci.

## hint:needs-gate

Przeciągnij układ sześciokrotnego bufora z szuflady **Części** do przerwy pośrodku.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:needs-led

Przeciągnij diodę LED z szuflady **Części**.

## hint:led-off-when-it-should-be-on

Dioda LED nie świeci. Sprawdź, czy układ ma zasilanie i czy dioda LED jest włożona we właściwą stronę.

## deeper:buffer

Bufor nie odwraca swojego wejścia, jak robi to bramka NOT. Kopiuje je, ale z mocnym, czystym wyjściem. Zaznacz LDR i zmniejsz jego **Natężenie światła**: gdy napięcie spadnie poniżej poziomu przełączania bufora, dioda LED gwałtownie gaśnie.
