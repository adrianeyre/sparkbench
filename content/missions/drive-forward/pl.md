<!-- Mission 112. Words only: the circuit and checks are in drive-forward.json. -->

## title

Jedź do przodu

## summary

Dodaj sterownik silników do robota, a potem patrz, jak dojeżdża do strefy celu na Arenie.

## complete

Twój robot wjechał do przodu na strefę celu. Oba koła kręciły się do przodu z tą samą prędkością, więc jechał prosto. Po drodze jego głowa patrzyła w lewo i w prawo.

## step:add-driver

Robot potrzebuje **sterownika silników** między płytką a silnikami. Pin płytki nie da silnikowi dość prądu, ale sterownik da. Włóż układ sterownika silników na środek płytki stykowej. Jego przewody już tam są.

## step:drive

Otwórz widok **Arena** i naciśnij **Uruchom**. Robot jedzie do przodu przez dwie sekundy. Powinien zatrzymać się na zielonej strefie celu, a po drodze spojrzeć w lewo i w prawo.

## tip:drive

Nad Stanowiskiem wybierz **Arena**, a potem naciśnij **Uruchom**. Gdy uruchomisz obwód na Stanowisku, robot stoi na podpórce i nie może jechać. Jeśli tak się stanie, naciśnij **Resetuj** i uruchom go jeszcze raz na Arenie.

## hint:needs-driver

Dodaj układ sterownika silników z szuflady z częściami.

## hint:left-motor-not-on-driver

Przewód lewego silnika musi dochodzić do pinu 3 sterownika. Włóż układ tam, gdzie pokazuje przezroczysta podpowiedź.

## hint:right-motor-not-on-driver

Przewód prawego silnika musi dochodzić do pinu 11 sterownika. Włóż układ tam, gdzie pokazuje przezroczysta podpowiedź.

## hint:driver-not-on-board

Pin 2 sterownika musi łączyć się z pinem 4 płytki. Włóż układ tam, gdzie pokazuje przezroczysta podpowiedź.

## hint:missed-goal

Robot nie dojechał do strefy celu. Sprawdź, czy uruchomienie zaczęło się na Arenie i czy oba koła kręcą się do przodu.

## hint:head-still

Głowa się nie obróciła. Sprawdź przewód od pinu 9 płytki do serwa.

## deeper:h-bridge

W sterowniku silników są dwa **mostki H**, po jednym na każdy silnik. Mostek H ma cztery przełączniki wokół silnika. Zamknij jedną parę, a prąd płynie w jedną stronę i silnik kręci się do przodu. Zamknij drugą parę, a prąd płynie w drugą stronę i silnik kręci się do tyłu. Płytka wybiera tylko, która para jest zamknięta. Prąd daje bateria.
