<!-- Mission 113. Words only: the circuit and checks are in spin-on-the-spot.json. -->

## title

Obrót w miejscu

## summary

Obróć jedno koło do przodu, a drugie do tyłu, a robot zakręci się tam, gdzie stoi.

## complete

Twój robot obrócił się w miejscu. Jego koła kręciły się z tą samą prędkością, ale w przeciwne strony, więc jego środek się nie ruszał. Tak skręca robot z dwoma napędzanymi kołami, gdy nie chce odjechać.

## step:join-enables

Sterownik silników działa tylko wtedy, gdy jego piny **enable** są w stanie HIGH. Płytka ustawia swoje piny 5 i 6 na HIGH. Dodaj dwa przewody: jeden od pinu 5 płytki do pinu 1 sterownika, a drugi od pinu 6 do pinu 9 sterownika.

## step:spin

Otwórz widok **Arena** i naciśnij **Uruchom**. Lewe koło kręci się do tyłu, a prawe do przodu. Patrz, jak robot obraca się co najmniej raz i nigdzie nie odjeżdża.

## tip:spin

Nad Stanowiskiem wybierz **Arena**, a potem naciśnij **Uruchom**. Gdy uruchomisz obwód na Stanowisku, robot stoi na podpórce i nie może jechać. Jeśli tak się stanie, naciśnij **Resetuj** i uruchom go jeszcze raz na Arenie.

## hint:left-enable-missing

Połącz pin 5 płytki z pinem 1 sterownika, tam, gdzie pokazuje przezroczysta podpowiedź.

## hint:right-enable-missing

Połącz pin 6 płytki z pinem 9 sterownika, tam, gdzie pokazuje przezroczysta podpowiedź.

## hint:not-spinning

Robot jeszcze ani razu się nie obrócił. Sprawdź, czy uruchomienie jest na Arenie i czy oba przewody enable są na miejscu.

## hint:wandered-off

Robot odjechał, zamiast obracać się tam, gdzie stoi. Oba koła muszą kręcić się z tą samą prędkością, w przeciwne strony.

## deeper:turn-radius

Gdy oba koła kręcą się w tę samą stronę z różnymi prędkościami, robot jedzie po łuku. Im większa różnica, tym ciaśniejszy łuk. Gdy prędkości są równe i przeciwne, łuk kurczy się do punktu: środka osi. To jest obrót w miejscu.
