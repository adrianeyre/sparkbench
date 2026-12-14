## title

Czterostopniowy miernik na wzmacniaczach operacyjnych

## summary

Poczwórny wzmacniacz operacyjny porównuje pokrętło z czterema stopniami drabinki rezystorów i zapala więcej diod LED, gdy pokrętło idzie w górę.

## complete

Twój miernik działa. Każdy wzmacniacz operacyjny zadaje jedno pytanie: czy pokrętło jest powyżej mojego stopnia? Pokrętło jest na 4,5 V, powyżej dwóch pierwszych stopni, więc świecą dwie diody LED. Kręć pokrętłem w górę, a dołączą kolejne. Tę pracę mógłby wykonać LM324 lub TL074.

## step:add-op-amp

Pokrętło i drabinka z pięciu rezystorów 10 kΩ są gotowe. Dodaj **poczwórny wzmacniacz operacyjny**. **LM324** to dobry początek. **TL074** też się nada. Pin 4 idzie do czerwonego przewodu, a pin 11 do czarnego. Jego cztery wejścia + (piny 3, 5, 10 i 12) idą wszystkie przy środkowej nóżce pokrętła. Jego cztery wejścia − idą do czterech stopni drabinki.

## step:add-leds

Dodaj cztery diody **LED**, po jednej od każdego rezystora 1 kΩ do czarnego przewodu. Każda długa nóżka jest zwrócona do swojego rezystora. Naciśnij **Uruchom**. Pokrętło jest na 4,5 V, więc świecą pierwsze dwie diody LED. Zaznacz pokrętło i przesuń **Położenie pokrętła** w górę, żeby zapalić więcej.

## hint:needs-op-amp

Przeciągnij poczwórny wzmacniacz operacyjny z szuflady **Części**. LM324 to dobry wybór.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:no-power

Pin 4 musi dzielić kolumnę z czerwonym przewodem. Pin 11 musi dzielić kolumnę z czarnym przewodem.

## hint:input-not-on-knob

Pin 3, wejście + pierwszego wzmacniacza operacyjnego, musi dzielić kolumnę ze środkową nóżką pokrętła.

## hint:step-wrong

Pin 2 powinien być na pierwszym stopniu drabinki, około 1,8 V. Sprawdź, czy wzmacniacz operacyjny siedzi we właściwych kolumnach.

## hint:needs-four-leds

Dodaj cztery diody LED, po jednej na każde wyjście wzmacniaczy operacyjnych.

## hint:first-step-low

Pierwsze wyjście powinno być w stanie wysokim. Sprawdź, czy pokrętło jest na 4,5 V, powyżej pierwszego stopnia.

## hint:second-step-low

Drugie wyjście powinno być w stanie wysokim. Sprawdź, czy pokrętło jest na 4,5 V, powyżej drugiego stopnia.

## hint:third-step-high

Trzecie wyjście powinno być w stanie niskim. Jego stopień jest na 5,4 V, powyżej pokrętła. Sprawdź, czy **Położenie pokrętła** jest na środku.

## deeper:four-in-one

Poczwórny wzmacniacz operacyjny to cztery wzmacniacze operacyjne w jednym układzie, które dzielą te same dwie nóżki zasilania. Tu żaden z nich nie ma sprzężenia zwrotnego, więc każdy jest komparatorem. Ich wyjścia przechodzą w stan wysoki, gdy pokrętło jest powyżej ich stopnia. Drabinka dzieli 9 V na stopnie po 1,8 V, więc stopnie są na 1,8, 3,6, 5,4 i 7,2 V.
