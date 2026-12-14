## title

Półkroki z DRV8825

## summary

DRV8825 może robić mniejsze kroki, gdy ustawisz jego pin M0 na stan wysoki. Połącz go z 5 V i policz obroty.

## complete

M0 w stanie wysokim ustawia DRV8825 w tryb półkroku: 400 kroków to jeden obrót. Silnik chodzi płynniej, a program policzył obroty w Monitorze szeregowym. DRV8825 sam wytwarza zasilanie logiki z 12 V silnika, więc nie potrzebuje przewodu VDD.

## step:add-driver

Dodaj **sterownik DRV8825**. Jego piny STEP i DIR idą do pinów 3 i 4 płytki. Jego pin VMOT idzie przy czerwonym przewodzie, a pin GND przy czarnym przewodzie. Jego cztery piny cewek idą do NEMA 17.

## step:join-m0

Dodaj Przewód od pinu **M0** sterownika do pinu **5V** płytki. Naciśnij **Uruchom**: Monitor szeregowy liczy obroty, a silnik robi półkroki.

## hint:needs-driver

Przeciągnij **sterownik DRV8825** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:step-not-on-pin

STEP sterownika musi być w jednej kolumnie z pinem 3 płytki.

## hint:dir-not-on-pin

DIR sterownika musi być w jednej kolumnie z pinem 4 płytki.

## hint:vmot-not-to-plus

VMOT sterownika musi być w jednej kolumnie z czerwonym przewodem.

## hint:gnd-not-to-minus

GND sterownika musi być w jednej kolumnie z czarnym przewodem.

## hint:m0-not-high

M0 sterownika musi być połączony Przewodem z pinem 5V płytki.

## hint:motor-current

Silnik nie dostaje jeszcze właściwego prądu.

## hint:motor-still

Do silnika nie dociera prąd. Sprawdź, czy cztery piny cewek trafiają do NEMA 17.

## hint:no-turns

Liczba obrotów nie dobiła jeszcze do 1. Pozwól działać trochę dłużej.

## deeper:m-pins

Trzy piny M0, M1 i M2 wybierają wielkość kroku. Wszystkie w stanie niskim to pełne kroki. M0 w stanie wysokim to półkroki. Więcej pinów w stanie wysokim daje ćwierć, jedną ósmą, jedną szesnastą i jedną trzydziestą drugą kroku. Każde zmniejszenie o połowę daje dwa razy więcej kroków na jeden obrót.
