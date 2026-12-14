## title

Zliczanie kolorów czujnikiem TCS3200

## summary

TCS3200 zamienia każdy kolor światła w strumień impulsów. Płytka mierzy ich czas i zapala diodę LED najsilniejszego koloru.

## complete

Twój czujnik koloru działa. TCS3200 ma cztery filtry kolorów. Płytka wybiera jeden pinami S2 i S3 i mierzy, jak długo OUT pozostaje w stanie niskim. Krótszy impuls oznacza więcej tego koloru. Płytka zapala czerwoną, zieloną lub niebieską diodę LED dla najsilniejszego.

## step:add-sensor

Dodaj **Czujnik koloru TCS3200**. Jego piny S0, S1, S2 i S3 idą do pinów płytki **D4**, **D5**, **D6** i **D7**. Jego OUT idzie do **D8**. Jego VCC idzie do pinu **5V** płytki, a GND przy czarnym przewodzie.

## step:show-red

Wciśnij **Uruchom**. Płytka wypisuje długość impulsu dla każdego koloru. Potem zaznacz czujnik i wybierz ustawienie **Dojrzały pomidor** dla jego **Koloru**. Czerwona dioda LED zapala się.

## tip:show-red

Wciśnij **Uruchom**, potem zaznacz czujnik i wybierz ustawienie **Dojrzały pomidor** dla **Koloru**.

## hint:needs-sensor

Przeciągnij **Czujnik koloru TCS3200** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń przewód, który je łączy.

## hint:vcc-not-to-5v

VCC czujnika musi być w jednej kolumnie z pinem **5V** płytki.

## hint:gnd-not-to-minus

GND czujnika musi być w jednej kolumnie z czarnym przewodem.

## hint:s0-not-on-d4

S0 czujnika musi być w jednej kolumnie z pinem **D4** płytki.

## hint:s3-not-on-d7

S3 czujnika musi być w jednej kolumnie z pinem **D7** płytki.

## hint:out-not-on-d8

OUT czujnika musi być w jednej kolumnie z pinem **D8** płytki.

## hint:no-reading

Płytka nie wypisała odczytu koloru. Wciśnij **Uruchom** i sprawdź przewody od czujnika.

## hint:red-lit

Prąd czerwonej diody LED nie jest jeszcze prawidłowy.

## hint:colour-not-red

Czerwona dioda LED nie świeci. Zaznacz czujnik i wybierz ustawienie **Dojrzały pomidor** dla **Koloru**, gdy obwód działa.

## deeper:pulse-timing

TCS3200 zamienia światło w falę prostokątną. Im więcej światła wybranego koloru, tym szybsza fala. Piny S0 i S1 zmniejszają skalę fali, żeby płytka mogła za nią nadążyć. Płytka mierzy, jak długo OUT pozostaje w stanie niskim: krótki impuls to szybka fala, a szybka fala to silny kolor.
