## title

Dostrzeż czarną linię czujnikiem TCRT5000

## summary

TCRT5000 świeci podczerwienią na podłoże i obserwuje, co się odbija. Czarna linia odsyła mniej.

## complete

Twój wykrywacz linii działa. TCRT5000 ma diodę podczerwieni i fototranzystor obok siebie. Białe podłoże odbija dużo światła, więc fototranzystor przewodzi, a dioda LED pozostaje wyłączona. Czarna linia odbija mało, fototranzystor przestaje przewodzić, a tranzystor NPN zapala diodę LED.

## step:add-sensor

Dodaj **czujnik odbiciowy TCRT5000**. Jego nóżka A idzie do rezystora 220 Ω, a nóżka K przy czarnym przewodzie. Jego nóżka C idzie do rezystora podciągającego 10 kΩ, a nóżka E przy czarnym przewodzie. Naciśnij **Uruchom**. Podłoże jest białe, więc dioda LED pozostaje ciemna.

## step:cross-the-line

Zaznacz czujnik i przesuń **Powierzchnia pod spodem** w dół do 5, prawie czarne. Odbija się mało światła i dioda LED się zapala.

## tip:cross-the-line

Zaznacz czujnik, a potem przesuń **Powierzchnia pod spodem** w dół, gdy Obwód działa.

## hint:needs-sensor

Przeciągnij **czujnik odbiciowy TCRT5000** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:k-not-to-minus

Nóżka K czujnika musi dzielić kolumnę z czarnym przewodem.

## hint:e-not-to-minus

Nóżka E czujnika musi dzielić kolumnę z czarnym przewodem.

## hint:sensor-not-in-loop

Nóżki czujnika muszą spotkać się z rezystorami: A idzie do rezystora 220 Ω, a C do rezystora 10 kΩ.

## hint:led-dark

Dioda LED świeci, ale podłoże jest białe. Sprawdź nóżki czujnika.

## hint:led-lit-early

Dioda LED świeci, ale podłoże jest białe. Sprawdź nóżki czujnika.

## hint:led-lit

Prąd diody LED nie jest jeszcze właściwy.

## hint:surface-still-white

Dioda LED nadal jest ciemna. Zaznacz czujnik i przesuń **Powierzchnia pod spodem** w dół w stronę czerni.

## deeper:distance-matters

Czujnik działa najlepiej w odległości około 2 lub 3 mm od powierzchni. Podnieś go wyżej, a wróci mniej światła, nawet od białego papieru. Dlatego roboty podążające za linią mocują czujniki nisko, tuż nad podłożem.
