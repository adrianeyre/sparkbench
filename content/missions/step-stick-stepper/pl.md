## title

Krok po kroku z NEMA 17

## summary

Sterownik step-stick zamienia dwa proste sygnały, STEP i DIR, w prądy cewek, których potrzebuje silnik krokowy NEMA 17.

## complete

Twój NEMA 17 kręci się o dwa obroty w jedną stronę, potem o dwa z powrotem, przyspieszając i zwalniając. Każdy impuls na STEP to jeden krok. DIR mówi, w którą stronę. Sterowniki A4988 i DRV8825 nazywają się step-stick i robią to samo. Płytka nigdy nie musi sama przełączać dużego prądu cewek.

## step:add-driver

Dodaj **sterownik step-stick**. **A4988** to dobry początek; **DRV8825** też by zadziałał. Jego piny STEP i DIR idą do pinów 3 i 4 płytki. Jego pin VMOT idzie przy czerwonym przewodzie, a pin GND przy czarnym przewodzie. W A4988 połącz RST i SLP, a VDD podłącz przy 5 V płytki.

## step:add-motor

Dodaj **Silnik krokowy NEMA 17**. Jego cztery przewody idą do pinów cewek sterownika: 1A i 1B dla pierwszej cewki, 2A i 2B dla drugiej. Naciśnij **Uruchom**: silnik kręci się o dwa obroty, potem o dwa z powrotem.

## hint:needs-driver

Przeciągnij **sterownik step-stick**, na przykład A4988, z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:step-not-on-pin

STEP sterownika musi dzielić kolumnę z pinem 3 płytki.

## hint:dir-not-on-pin

DIR sterownika musi dzielić kolumnę z pinem 4 płytki.

## hint:vmot-not-to-plus

VMOT sterownika musi dzielić kolumnę z czerwonym przewodem.

## hint:gnd-not-to-minus

GND sterownika musi dzielić kolumnę z czarnym przewodem.

## hint:needs-motor

Przeciągnij **Silnik krokowy NEMA 17** z szuflady **Części**.

## hint:motor-current

Silnik nie dostaje jeszcze właściwego prądu.

## hint:motor-still

Żaden prąd nie dociera do cewek silnika. Sprawdź, czy jego przewody trafiają do 1A, 1B, 2A i 2B oraz czy sterownik ma zasilanie.

## hint:program-silent

Program nie skończył swoich ruchów. Jeśli silnik stoi, sterownik może nie mieć zasilania na VDD albo RST i SLP mogą nie być połączone.

## deeper:microsteps

NEMA 17 potrzebuje 200 pełnych kroków na jeden obrót. Sterownik może też podzielić każdy krok na pół, ćwiartki i mniejsze części. Wybierają to piny MS. Mniejsze kroki sprawiają, że silnik pracuje płynniej i ciszej.

## deeper:current-limit

Step-stick utrzymuje prąd cewek na **limicie prądu**, który ustawisz, żeby cewki się nie spaliły. Własne zasilanie silnika 12 V to znacznie więcej, niż potrzebują jego cewki. Sterownik rąbie je na impulsy, które dają właśnie właściwy prąd.
