## title

Krok po kroku przez nuty

## summary

Sekwencer krokowy gra następną z ośmiu nut przy każdym takcie zegara. Powolny 555 daje takty.

## complete

Sekwencer gra nową nutę przy każdym takcie. Każde zbocze narastające na CLK przesuwa go o jeden krok, a po ośmiu zaczyna od nowa. 555 ustala tempo: wolniejszy zegar gra wolniejszą melodię. Zmień **Wzór**, żeby usłyszeć linię basową.

## step:add-sequencer

Zegar 555 jest gotowy i tyka około czterech razy na sekundę. Dodaj **sekwencer krokowy**. Jego nóżka VCC idzie do czerwonego przewodu, a nóżka GND do czarnego. Jego nóżka CLK idzie do wyjścia 555, pin 3.

## step:run-it

Naciśnij **Uruchom**. Każdy takt gra następną nutę. Potem zaznacz sekwencer i ustaw **Wzór** na Linia basowa.

## tip:run-it

Naciśnij **Uruchom**, potem zaznacz sekwencer i ustaw **Wzór** na Linia basowa.

## hint:needs-sequencer

Przeciągnij **sekwencer krokowy** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:sequencer-power

Nóżka VCC sekwencera musi dzielić kolumnę z czerwonym przewodem.

## hint:sequencer-ground

Nóżka GND sekwencera musi dzielić kolumnę z czarnym przewodem.

## hint:clock-not-on-output

Nóżka CLK musi dzielić kolumnę z wyjściem 555, pin 3.

## hint:needs-bassline

Zaznacz sekwencer i ustaw **Wzór** na Linia basowa.

## hint:keep-running

Niech Obwód działa jeszcze trochę dłużej.

## hint:no-sound

Zegar nigdy nie przechodzi w stan wysoki. Sprawdź, czy nóżka CLK sekwencera jest na pinie 3.

## hint:stuck-on

Zegar nigdy nie przechodzi w stan niski. Niech Obwód działa jeszcze trochę dłużej.

## deeper:tempo-from-the-clock

Zegar 555 działa z częstotliwością około

$$ f ≈ 1.44 / ((10 kΩ + 2 × 68 kΩ) × 2.2 µF) ≈ 4.5 Hz $$

Więc sekwencer gra około czterech nut na sekundę. Użyj mniejszego kondensatora, żeby melodia była szybsza.
