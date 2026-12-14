## title

Czterostopniowy miernik z komparatorami

## summary

Poczwórny komparator zapala więcej diod LED, gdy pokrętło idzie w górę. Tę pracę mogą wykonać dwa układy.

## complete

Twój miernik działa. Każdy komparator zadaje jedno pytanie: czy pokrętło jest powyżej mojego stopnia? Jeśli tak, jego wyjście ściąga w dół i jego dioda LED zapala się. Zrobiłby to LM339 albo LM2901.

## step:add-comparator

Pokrętło i drabinka z pięciu rezystorów 10 kΩ są już gotowe. Dodaj **poczwórny komparator**. **LM339** to dobry początek. **LM2901** też się nada. Pin 3 idzie do czerwonego przewodu, a pin 12 do czarnego przewodu. Jego cztery wejścia − (piny 4, 6, 8 i 10) idą wszystkie obok środkowej nóżki pokrętła. Jego cztery wejścia + idą do czterech stopni drabinki.

## step:add-leds

Dodaj cztery **diody LED**, każdą od jednego rezystora 1 kΩ do wyjścia jego komparatora. Każda długa nóżka jest skierowana do swojego rezystora. Naciśnij **Uruchom**. Pokrętło jest na 4,5 V, więc zapalają się pierwsze dwie diody. Zaznacz pokrętło i przesuń **Położenie pokrętła** w górę, żeby zapalić więcej.

## hint:needs-comparator

Przeciągnij poczwórny komparator z szuflady **Części**. LM339 to dobry wybór.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń przewód, który je łączy.

## hint:no-power

Pin 3 musi być w tej samej kolumnie co czerwony przewód. Pin 12 musi być w tej samej kolumnie co czarny przewód.

## hint:input-not-on-knob

Pin 4, wejście − pierwszego komparatora, musi być w tej samej kolumnie co środkowa nóżka pokrętła.

## hint:step-wrong

Pin 5 powinien być na pierwszym stopniu drabinki, około 1,8 V. Sprawdź, czy układ stoi w dobrych kolumnach.

## hint:needs-four-leds

Dodaj cztery diody LED, po jednej na każde wyjście komparatora.

## hint:first-not-low

Pierwsze wyjście powinno ściągać w dół. Sprawdź, czy krótka nóżka diody jest na wyjściu i czy pokrętło jest na 4,5 V.

## hint:second-not-low

Drugie wyjście powinno ściągać w dół. Sprawdź, czy krótka nóżka diody jest na wyjściu i czy pokrętło jest na 4,5 V.

## hint:third-not-off

Trzecie wyjście powinno być wyłączone, bo jego stopień jest na 5,4 V, powyżej pokrętła. Sprawdź, czy **Położenie pokrętła** jest pośrodku.

## deeper:pull-low

Wyjście komparatora może tylko ściągać w dół. Jego dioda wisi od czerwonego przewodu do wyjścia, więc dioda świeci, gdy wyjście ściąga w dół. Dzieje się tak, gdy pokrętło (−) jest powyżej stopnia (+). Drabinka daje stopnie 1,8, 3,6, 5,4 i 7,2 V. Przy 4,5 V przekroczone są dwa stopnie.
