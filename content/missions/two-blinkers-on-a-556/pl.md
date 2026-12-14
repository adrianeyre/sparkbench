## title

Dwie migawki na 556

## summary

Układ 556 zawiera dwa timery 555. Tę pracę mogą wykonać dwa układy, a każda połowa miga własną diodą LED.

## complete

Obie połowy migają. Dzielą zasilanie, ale każda ma własne rezystory i kondensator, więc każda odmierza własny czas. Tę pracę mógłby wykonać 556 lub ICM7556.

## step:add-chip

Dwa zestawy rezystorów są gotowe, po jednym dla każdego timera. Dodaj **podwójny timer**. **556** to dobry początek. **ICM7556** też się nada. Pin 14 idzie do czerwonego przewodu, a pin 7 do czarnego. Piny 4 i 10 też idą do czerwonego przewodu. Timer pierwszy używa pinów 1, 2, 5 i 6. Timer drugi używa pinów 8, 9, 12 i 13.

## step:add-capacitors

Dodaj dwa **kondensatory**, po jednym na końcu każdego długiego rezystora, do czarnego przewodu. Każda nóżka + jest przy swoim rezystorze. Zaznacz każdy i ustaw jego **Pojemność** na 22 µF. Dodaj też dwie diody **LED**, od każdego rezystora 470 Ω do czarnego przewodu. Naciśnij **Uruchom** i patrz, jak obie migają.

## hint:needs-chip

Przeciągnij podwójny timer z szuflady **Części**. 556 to dobry wybór.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:no-power

Pin 14 musi dzielić kolumnę z czerwonym przewodem.

## hint:no-ground

Pin 7 musi dzielić kolumnę z czarnym przewodem.

## hint:first-timer-wrong

Pin 1, pin rozładowania pierwszego timera, musi dzielić kolumnę z rezystorem 1 kΩ.

## hint:needs-two-capacitors

Dodaj dwa kondensatory, po jednym dla każdego timera.

## hint:needs-two-leds

Dodaj dwie diody LED, po jednej dla każdego timera.

## hint:first-cap-plus

Nóżka + kondensatora musi łączyć się z końcem rezystora 22 kΩ, przy pinie progowym pierwszego timera (pin 2).

## hint:second-cap-plus

Nóżka + kondensatora musi łączyć się z końcem rezystora 47 kΩ, przy pinie progowym drugiego timera (pin 12).

## hint:keep-running

Niech działa kilka sekund, żebyś zobaczył, jak diody LED migają.

## hint:never-on

Dioda LED się nie zapaliła. Sprawdź, czy jej długa nóżka jest przy rezystorze.

## hint:never-off

Dioda LED świeci cały czas. Sprawdź, czy kondensatory są ustawione na 22 µF.

## deeper:two-halves

556 to dwa timery 555 w jednym układzie, ze wspólnym zasilaniem. Pierwszy ma rezystor 22 kΩ, więc miga mniej więcej dwa razy szybciej niż drugi, który ma rezystor 47 kΩ. ICM7556 to wersja CMOS o małym poborze mocy, z tymi samymi nóżkami.
