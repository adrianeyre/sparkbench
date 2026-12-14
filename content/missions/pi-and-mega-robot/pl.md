<!-- Mission 111. Words only: the circuit and checks are in pi-and-mega-robot.json. -->

## title

Robot z Pi i Mega: mózg i mięśnie

## summary

Niech komputer w stylu Pi decyduje, a płytka typu Mega działa: polecenia szeregowe z Pi kręcą dwoma silnikami.

## complete

Mózg myśli, a mięśnie się ruszają. Wiele robotów dzieli pracę właśnie tak: komputer decyduje, a płytka z mikrokontrolerem steruje silnikami.

## step:add-driver

Na Stanowisku czekają dwie płytki. **Komputer w stylu Pi** to mózg: jego program w języku Python wysyła literę F (forward, do przodu), a potem S (stop). **Płytka typu Mega** to mięśnie: jej program zamienia każdą literę w ruchy silników. Zaznacz każdą z nich, żeby przeczytać jej program.

Silniki potrzebują więcej prądu, niż może dać pin płytki, więc dodaj **sterownik silników typu L298N** i **baterię** dla silników. Połącz **+** baterii z **12V** sterownika, jej **−** z **GND** sterownika, a ten **GND** połącz z **GND** płytki Mega.

## step:control-wires

Teraz przewody sterujące. Połącz **D8** płytki Mega z **IN1** sterownika, **D9** z **IN2**, **D10** z **IN3** i **D11** z **IN4**.

## step:add-motors

Dodaj dwa **silniki DC**, po jednym na każde koło. Podłącz lewy silnik do **OUT1** i **OUT2** sterownika, a prawy do **OUT3** i **OUT4**.

## step:usb-link

Na koniec połącz mózg z mięśniami. Przewód od pinu **USB** w Pi do pinu **USB** w Mega to łącze USB: przenosi polecenia i do tego zasila Mega. Tutaj oba przewody spotykają się w jednej kolumnie płytki stykowej.

## step:run-it

Naciśnij **Uruchom**. Pi się uruchamia, a potem wysyła F: oba silniki się kręcą. Dwie sekundy później wysyła S i silniki stają. Otwórz **Monitor szeregowy** płytki Mega, żeby zobaczyć, jak przychodzi każde polecenie.

## tip:run-it

Naciśnij **Uruchom**, poczekaj, aż Pi się uruchomi, i patrz na silniki.

## hint:driver-not-powered

Połącz **+** baterii z **12V** sterownika, a **−** baterii z **GND** sterownika.

## hint:no-common-ground

Połącz **GND** sterownika z pinem **GND** na płytce typu Mega, żeby obie strony zgadzały się co do 0 V.

## hint:control-not-wired

Połącz **D8**, **D9**, **D10** i **D11** płytki Mega z **IN1**, **IN2**, **IN3** i **IN4** sterownika, w tej kolejności.

## hint:motors-not-wired

Każdy silnik łączy się z dwoma wyjściami: lewy z **OUT1** i **OUT2**, prawy z **OUT3** i **OUT4**. **+** silnika idzie do pierwszego wyjścia z każdej pary.

## hint:boards-not-linked

Połącz pin **USB** w Pi z pinem **USB** w Mega, przez tę samą kolumnę płytki stykowej albo jednym przewodem.

## hint:no-commands

Do płytki Mega nie dotarło jeszcze żadne polecenie. Niech obwód działa: Pi potrzebuje chwili, żeby się uruchomić. Sprawdź, czy łącze USB łączy oba piny **USB**.

## hint:motors-still

Polecenie dotarło, ale silniki się nie obróciły. Sprawdź, czy bateria jest połączona ze sterownikiem i czy przewody sterujące idą do pinów od IN1 do IN4.

## deeper:why-two

Komputer taki jak Pi dobrze podejmuje decyzje: może uruchamiać duże programy, widzieć kamerą albo łączyć się z internetem. Ale czasem zatrzymuje się na chwilę, żeby zrobić coś innego. Płytka z mikrokontrolerem robi jedno małe zadanie, zawsze na czas. Dlatego Pi decyduje, a Mega pilnuje, żeby silniki się kręciły.

## deeper:h-bridge

Każda połowa sterownika to mostek H: cztery przełączniki wokół silnika. IN1 w stanie wysokim i IN2 w stanie niskim kręcą silnikiem w jedną stronę. Zamień je, a silnik kręci się w drugą stronę. Oba w stanie niskim, a silnik staje.
