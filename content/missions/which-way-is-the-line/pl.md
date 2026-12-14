<!-- Mission 116. Words only: the circuit and checks are in which-way-is-the-line.json. -->

## title

Gdzie jest linia?

## summary

Zamontuj pod robotem listwę czujników linii. Widzi ona, po której stronie jest czarna linia, a robot skręca w jej stronę.

## complete

Twój robot znalazł linię i dojechał po niej do końca. Na początku tylko czujnik na lewo od środka widział taśmę. Program zatrzymał lewe koło, więc robot skręcił w lewo na linię.

## step:add-array

Dodaj **5-kanałową listwę czujników linii**. Jej pięć czujników siedzi w rzędzie pod przodem robota. Każde wyjście przechodzi w stan HIGH nad czarną linią. Jej przewody do płytki już tam są.

## step:find-the-line

Otwórz widok **Arena** i naciśnij **Uruchom**. Robot startuje tuż na prawo od linii. Powinien skręcić w lewo na linię, a potem jechać po niej do strefy celu na końcu.

## tip:find-the-line

Nad Stanowiskiem wybierz **Arena**, a potem naciśnij **Uruchom**. Gdy uruchomisz obwód na Stanowisku, robot stoi na podpórce i nie może jechać. Jeśli tak się stanie, naciśnij **Resetuj** i uruchom go jeszcze raz na Arenie.

## hint:needs-array

Dodaj 5-kanałową listwę czujników linii z szuflady z częściami.

## hint:array-unpowered

VCC listwy musi łączyć się z 5V płytki. Włóż listwę tam, gdzie pokazuje przezroczysta podpowiedź.

## hint:left-not-on-board

Wyjście D2 listwy musi łączyć się z pinem 3 płytki. Włóż listwę tam, gdzie pokazuje przezroczysta podpowiedź.

## hint:middle-not-on-board

Wyjście D3 listwy musi łączyć się z pinem 10 płytki. Włóż listwę tam, gdzie pokazuje przezroczysta podpowiedź.

## hint:right-not-on-board

Wyjście D4 listwy musi łączyć się z pinem 11 płytki. Włóż listwę tam, gdzie pokazuje przezroczysta podpowiedź.

## hint:missed-the-end

Robot nie dojechał do końca linii. Sprawdź, czy uruchomienie jest na Arenie.

## hint:lost-the-line

Robot zjechał z linii. Sprawdź przewody listwy: lewy czujnik musi iść do pinu 3, a prawy do pinu 11.

## deeper:infrared-reflection

Każdy czujnik ma obok siebie diodę podczerwieni i czujnik światła. Biała taśma i jasna podłoga odbijają większość światła. Czarna taśma je pochłania. Komparator na listwie zamienia każdy odczyt na HIGH (ciemno) albo LOW (jasno). Pokrętło **Czułość** ustala, w którym miejscu się przełącza.
