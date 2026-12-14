## title

Usterki układów logicznych

## summary

Liczniki, przerzutniki, bufory i transoptory mają po jednym błędzie. Znajdź go.

## question:counter-clear-high

Zegar miga, ale diody LED licznika nigdy się nie zmieniają. Który przewód jest zły?

## hint:counter-clear-high

Wejście zerujące licznika musi pozostać w stanie niskim, żeby liczył.

## explain:counter-clear-high

Dodatkowy przewód utrzymuje wejście zerujące licznika w stanie wysokim. Licznik trzymany w zerowaniu nie może liczyć: jego wyjścia pozostają niskie.

## question:counter-unpowered

Zegar miga, ale diody LED licznika pozostają ciemne. Który przewód jest zły?

## hint:counter-unpowered

Pin 14 to zasilanie + układu.

## explain:counter-unpowered

Przewód do pinu 14 jest o jedną kolumnę dalej, więc licznik nie ma zasilania.

## question:flip-flop-no-feedback

Przerzutnik powinien migać diodą LED z połową prędkości zegara. Dioda LED pozostaje ciemna. Który przewód jest problemem?

## hint:flip-flop-no-feedback

Wyjście Q̄ wraca na wejście D.

## explain:flip-flop-no-feedback

Przewód od D (pin 2) jest poza swoim rzędem. Bez niczego na D przerzutnik się nie przełącza.

## question:flip-flop-ground-wrong

Żółty zegar miga, ale dioda LED przerzutnika pozostaje ciemna. Który przewód jest zły?

## hint:flip-flop-ground-wrong

Pin 7 to zasilanie − układu.

## explain:flip-flop-ground-wrong

Przewód od pinu 7 idzie do szyny +. Oba piny zasilania są na +, więc przerzutnik nie ma zasilania.

## question:schmitt-nand-disabled

Ten migacz z bramką NAND Schmitta powinien migać diodą LED. Dioda LED pozostaje ciemna. Która część jest źle ustawiona?

## hint:schmitt-nand-disabled

Przełącznik włącza bramkę.

## explain:schmitt-nand-disabled

Przełącznik włączający jest wyłączony. Przy jednym wejściu niskim wyjście NAND pozostaje wysokie, więc zegar nie działa.

## question:buffer-unpowered

Czujnik odczytuje jasno, ale dioda LED bufora pozostaje ciemna. Który przewód jest zły?

## hint:buffer-unpowered

Pin 1 to zasilanie + tego układu.

## explain:buffer-unpowered

Przewód do pinu 1 jest o jedną kolumnę dalej, więc bufor nie ma zasilania.

## question:buffer-led-backwards

Wyjście bufora 74HC4050 jest wysokie, ale jego dioda LED pozostaje ciemna. Co jest nie tak?

## hint:buffer-led-backwards

Sprawdź, w którą stronę jest skierowana dioda LED.

## explain:buffer-led-backwards

Dioda LED jest włożona w złą stronę, więc prąd nie płynie.

## question:opto-input-open

Przełącznik jest włączony, ale dioda LED transoptora pozostaje ciemna. Który przewód jest problemem?

## hint:opto-input-open

Wewnętrzna dioda LED układu potrzebuje drogi powrotnej do −.

## explain:opto-input-open

Przewód od katody układu (pin 2) do − jest poza swoim rzędem. Wewnętrzna dioda LED nie ma drogi powrotnej, więc nigdy się nie zapala i nic nie przechodzi przez przerwę.

## question:opto-weak-input

Przełącznik jest włączony, ale dioda LED wyjścia tego 4N35 jest prawie ciemna. Która część ma złą wartość?

## hint:opto-weak-input

Odczytaj wartość rezystora wejściowego.

## explain:opto-weak-input

Rezystor wejściowy ma 1 MΩ, więc przez wewnętrzną diodę LED układu płynie tylko kilka µA. Prawie żadne światło nie przechodzi przez przerwę.
