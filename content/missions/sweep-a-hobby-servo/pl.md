## title

Wychylaj serwo modelarskie

## summary

Serwo modelarskie obraca się do kąta. Małe MG90S albo duże MG996R robią to samo z jednego przewodu sygnałowego.

## complete

Serwo wychyla się do 0°, a potem do 180°. Płytka wysyła impuls co 20 ms, a szerokość impulsu ustala kąt. Małe serwo, takie jak MG90S, i mocne, takie jak MG996R, używają tych samych trzech przewodów. Duże po prostu pobiera więcej prądu.

## step:add-servo

Dodaj **serwo modelarskie**. **Mikroserwo MG90S** to dobry początek; **serwo z metalowymi zębatkami MG996R** albo zwykłe **serwo** też się nada. Jego nóżka sygnału idzie do pinu 9 płytki. Nóżka zasilania idzie obok czerwonego przewodu, a nóżka masy obok czarnego.

## step:run-it

Naciśnij **Uruchom**. Serwo wychyla się od krańca do krańca, raz na sekundę. Zaznacz je, żeby zobaczyć, ile prądu pobiera.

## tip:run-it

Naciśnij **Uruchom**. Serwo wychyla się do 0°, czeka, a potem wychyla się do 180°.

## hint:needs-servo

Przeciągnij **serwo modelarskie**, na przykład mikroserwo MG90S, z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:signal-not-on-pin

Nóżka sygnału serwa musi dzielić kolumnę z pinem 9 płytki.

## hint:power-not-to-plus

Nóżka zasilania serwa musi dzielić kolumnę z czerwonym przewodem.

## hint:ground-not-to-minus

Nóżka masy serwa musi dzielić kolumnę z czarnym przewodem.

## hint:servo-current

Serwo nie pobiera jeszcze właściwego prądu.

## hint:servo-still

Serwo nie dostaje zasilania. Sprawdź jego trzy nóżki.

## hint:program-silent

Naciśnij **Uruchom** i poczekaj chwilę, aż Program dotrze do drugiego końca.

## deeper:pulse-width

Serwo modelarskie czeka na impuls co 20 ms. Impuls 0,6 ms oznacza 0°, 1,5 ms oznacza środek, a 2,4 ms oznacza 180°. W środku mały silnik się obraca, aż czujnik powie, że osiągnął ten kąt.

## deeper:big-and-small

MG90S to małe serwo z plastikowymi lub metalowymi zębatkami. MG996R jest większe i mocniejsze. Duże serwo może pobierać ponad amper, gdy mocno pcha, więc daj mu własne zasilanie, a nie pin 5 V płytki.
