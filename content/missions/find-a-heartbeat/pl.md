## title

Znajdź bicie serca

## summary

MAX30102 świeci w opuszek palca i obserwuje, jak światło słabnie przy każdym uderzeniu serca. Płytka liczy uderzenia.

## complete

Twój pulsometr działa. Krew pochłania więcej światła za każdym razem, gdy serce przepycha ją przez palec. MAX30102 wysyła odczyty światła do płytki przez I2C. Płytka znajduje dołki, mierzy czas między nimi i wypisuje uderzenia na minutę.

## step:add-sensor

Dodaj **czujnik tętna MAX30102**. Jego VIN idzie do pinu **5V** płytki, a GND przy czarnym przewodzie. Jego SDA idzie do **A4**, a SCL do **A5**.

## step:put-a-finger-on

Naciśnij **Uruchom** i otwórz **Monitor szeregowy**. Zaznacz czujnik i włącz **Palec na czujniku**. Po kilku uderzeniach płytka wypisuje uderzenia na minutę.

## tip:put-a-finger-on

Naciśnij **Uruchom**, potem zaznacz czujnik i włącz **Palec na czujniku**.

## hint:needs-sensor

Przeciągnij **czujnik tętna MAX30102** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:vin-not-to-5v

VIN czujnika musi być w jednej kolumnie z pinem **5V** płytki.

## hint:gnd-not-to-minus

GND czujnika musi być w jednej kolumnie z czarnym przewodem.

## hint:sda-not-on-a4

SDA czujnika musi być w jednej kolumnie z pinem **A4** płytki.

## hint:scl-not-on-a5

SCL czujnika musi być w jednej kolumnie z pinem **A5** płytki.

## hint:no-beats

Płytka nie znalazła jeszcze uderzenia. Naciśnij **Uruchom**, włącz **Palec na czujniku** i poczekaj kilka sekund.

## deeper:red-and-infrared

MAX30102 ma czerwoną diodę LED i diodę LED podczerwoną. Krew niosąca tlen pochłania je inaczej. Porównanie obu odczytów może pokazać, ile tlenu niesie krew. Ta Misja liczy uderzenia tylko ze światła podczerwonego.
