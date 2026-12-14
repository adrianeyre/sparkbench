<!-- Mission 117. Words only: the circuit and checks are in follow-the-oval.json. -->

## title

Jedź po owalu

## summary

Podłącz lewy i prawy czujnik listwy do płytki, a robot objedzie dookoła cały owal z czarnej taśmy.

## complete

Twój robot przejechał całe okrążenie owalu i ani razu nie zgubił linii. Na prostych środkowy czujnik widział taśmę. Na zakrętach taśma wsuwała się pod czujnik z boku, a robot skręcał w tę stronę.

## step:join-sides

Program jeszcze nie widzi czujników po obu stronach środka. Dodaj dwa przewody: jeden z **D2** listwy do pinu 3 płytki, a drugi z **D4** do pinu 11.

## step:lap

Otwórz widok **Arena** i naciśnij **Uruchom**. Robot powinien objechać cały owal i wrócić tam, skąd ruszył, a jego czujniki powinny przez cały czas być nad linią.

## tip:lap

Nad Stanowiskiem wybierz **Arena**, a potem naciśnij **Uruchom**. Gdy uruchomisz obwód na Stanowisku, robot stoi na podpórce i nie może jechać. Jeśli tak się stanie, naciśnij **Resetuj** i uruchom go jeszcze raz na Arenie.

## hint:left-missing

Połącz D2 listwy z pinem 3 płytki, tam gdzie pokazuje przezroczysta podpowiedź.

## hint:right-missing

Połącz D4 listwy z pinem 11 płytki, tam gdzie pokazuje przezroczysta podpowiedź.

## hint:lost-the-line

Robot zjechał z linii na zakręcie. Może skręcić tylko wtedy, gdy czujnik z boku powie płytce, gdzie jest linia. Sprawdź oba przewody.

## hint:no-lap

Robot jeszcze nie wrócił na start. Niech dalej jedzie na Arenie, i sprawdź, czy trzyma się zakrętów.

## deeper:bang-bang

Ten program tylko zatrzymuje jedno koło albo napędza oba. Nigdy nie skręca łagodnie. To się nazywa sterowanie **dwustanowe**, jak ogrzewanie, które jest albo włączone, albo wyłączone. Działa, ale robot się kiwa. Lepsze roboty jeżdżące po linii używają wyjść analogowych, żeby skręcać mocniej, gdy linia jest dalej od środka.
