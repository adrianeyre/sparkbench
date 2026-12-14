<!-- Mission 114. Words only: the circuit and checks are in drive-a-square.json. -->

## title

Jedź po kwadracie

## summary

Jedź do przodu, obróć się o ćwierć obrotu i zrób to cztery razy: robot narysuje kwadrat.

## complete

Twój robot przejechał po kwadracie i skończył blisko miejsca startu. Każdy bok był jazdą prosto. Każdy róg był ćwierćobrotem w miejscu. Program ustala, jak długo trwa każdy ruch.

## step:join-right-motor

Prawemu silnikowi nie da się jeszcze powiedzieć, w którą stronę ma się kręcić. Dodaj dwa przewody: jeden od pinu 8 płytki do pinu 10 sterownika, a drugi od pinu 2 do pinu 15 sterownika.

## step:square

Otwórz widok **Arena** i naciśnij **Uruchom**. Robot jedzie do przodu, a potem obraca się w lewo w miejscu, i tak cztery razy. Powinien przejechać przez strefę celu w dalekim rogu i obrócić się całkiem dookoła.

## tip:square

Nad Stanowiskiem wybierz **Arena**, a potem naciśnij **Uruchom**. Gdy uruchomisz obwód na Stanowisku, robot stoi na podpórce i nie może jechać. Jeśli tak się stanie, naciśnij **Resetuj** i uruchom go jeszcze raz na Arenie.

## hint:right-input-a-missing

Połącz pin 8 płytki z pinem 10 sterownika, tam, gdzie pokazuje przezroczysta podpowiedź.

## hint:right-input-b-missing

Połącz pin 2 płytki z pinem 15 sterownika, tam, gdzie pokazuje przezroczysta podpowiedź.

## hint:missed-corner

Robot nie dojechał do dalekiego rogu. Sprawdź, czy na prostych odcinkach oba koła kręcą się do przodu.

## hint:not-turned-round

Robot nie obrócił się całkiem dookoła. Sprawdź, czy na każdym rogu prawe koło kręci się do przodu, a lewe do tyłu.

## deeper:dead-reckoning

Robot nie wie, gdzie jest. Po prostu jedzie przez jakiś czas i obraca się przez jakiś czas. To się nazywa **nawigacja zliczeniowa**. Na każdym rogu dochodzą małe błędy, więc po wielu kwadratach robot zjeżdża z trasy. Prawdziwe roboty sprawdzają się czujnikami, na przykład licznikami obrotów kół albo kompasem, żeby trzymać się trasy.
