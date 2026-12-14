## title

Wybierz licznik binarny

## summary

Licznik binarny liczy takty zegara i pokazuje wynik na czterech diodach LED.

## complete

Licznik dodawał jeden przy każdym takcie. Cztery diody LED pokazują wynik binarnie, 1, 2, 4 i 8. 74HC393, 74HCT393 i 74LS393 liczą tak samo.

## step:add-chip

Układ 555 robi wolny zegar, około dwóch taktów na sekundę. Dodaj układ **licznik binarny** nad środkową przerwą, obok. Każdy się nada: 74HC393, 74HCT393 albo 74LS393.

## step:add-leds

Dodaj cztery **diody LED**, każdą z **rezystorem** 330 Ω, od czterech wyjść licznika do strony −. Naciśnij **Uruchom**. Zielona dioda LED, najniższy bit, miga przy każdym takcie. Pozostałe migają wolniej.

## hint:needs-chip

Przeciągnij układ licznika z szuflady **Części** na środkową przerwę.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:needs-leds

Przeciągnij cztery diody LED z szuflady **Części**.

## hint:keep-running

Zostaw go włączonego na kilka sekund, żeby zobaczyć miganie diod LED.

## hint:never-on

Jedna dioda LED jeszcze się nie zapaliła. Sprawdź, w którą stronę jest włożona każda dioda LED.

## hint:never-off

Jedna dioda LED świeci cały czas. Sprawdź, czy każda jest połączona z własnym wyjściem licznika.

## deeper:binary

Każde wyjście przełącza się z połową szybkości poprzedniego. Odczytaj diody LED jako 1, 2, 4 i 8, a wzór liczy od 0 do 15 i zaczyna od nowa.
