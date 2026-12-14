<!-- Mission 115. Words only: the circuit and checks are in avoid-the-wall.json. -->

## title

Omijanie przeszkód

## summary

Podłącz ultradźwiękowy czujnik robota do płytki, żeby jego program mógł go zatrzymać, zanim uderzy w ścianę.

## complete

Twój robot zatrzymał się przed ścianą i jej nie dotknął. Program wysyła impuls z czujnika około pięćdziesiąt razy na sekundę. Gdy echo mówi, że coś jest bliżej niż 20 cm, robot staje i odwraca się.

## step:add-echo-resistor

Przewód **Echo** czujnika musi dochodzić do pinu 11 płytki przez **rezystor**. Rezystor chroni pin, gdyby coś poszło nie tak. Dodaj rezystor tam, gdzie pokazuje przezroczysta podpowiedź.

## step:stop-in-time

Otwórz widok **Arena** i naciśnij **Uruchom**. Robot jedzie w stronę ściany. Powinien zatrzymać się na strefie celu, około 20 cm od ściany, i nigdy jej nie dotknąć. Potem odwraca się.

## tip:stop-in-time

Nad Stanowiskiem wybierz **Arena**, a potem naciśnij **Uruchom**. Gdy uruchomisz obwód na Stanowisku, robot stoi na podpórce i nie może jechać. Jeśli tak się stanie, naciśnij **Resetuj** i uruchom go jeszcze raz na Arenie.

## hint:needs-resistor

Dodaj rezystor z szuflady z częściami.

## hint:echo-not-joined

Rezystor musi łączyć przewód Echo czujnika z pinem 11 płytki. Włóż go tam, gdzie pokazuje przezroczysta podpowiedź.

## hint:missed-stop-zone

Robot nie zatrzymał się na strefie celu. Sprawdź, czy uruchomienie jest na Arenie.

## hint:hit-the-wall

Robot dotknął ściany. Bez echa program nie wie, jak daleko jest ściana. Sprawdź, czy rezystor łączy przewód Echo z pinem 11.

## deeper:speed-of-sound

Dźwięk pokonuje około 343 metry na sekundę, czyli 0.0343 cm na mikrosekundę. Impuls leci do ściany i z powrotem, więc odległość to czas echa × 0.0343 ÷ 2. To to samo co czas echa ÷ 58, i tak właśnie liczy to program.
