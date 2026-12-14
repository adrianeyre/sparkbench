## title

Odczyt czujnika pogody

## summary

DHT11 lub DHT22 mierzy temperaturę i wilgotność i wysyła je do płytki jednym przewodem.

## complete

Twój czujnik pogody działa. DHT wysyła płytce krótką serię impulsów przewodem DATA, w której zawarte są temperatura i wilgotność. Płytka wypisuje je co dwie sekundy. Gdy temperatura przekroczy 28 °C, program zapala diodę LED. DHT22 jest dokładniejszy niż DHT11.

## step:add-sensor

Dodaj czujnik **DHT22**. **DHT11** wykona tę samą pracę. Jego VCC idzie do pinu **5V** płytki, a GND przy czarnym przewodzie. Jego DATA idzie do pinu **D2** płytki.

## step:warm-the-air

Wciśnij **Uruchom** i otwórz **Monitor szeregowy**. Płytka wypisuje temperaturę i wilgotność. Zaznacz czujnik i podnieś **Temperaturę** do 30 °C. Dioda LED zapala się.

## tip:warm-the-air

Wciśnij **Uruchom**, potem zaznacz czujnik i podnieś **Temperaturę**.

## hint:needs-sensor

Przeciągnij **DHT22** lub **DHT11** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń przewód, który je łączy.

## hint:vcc-not-to-5v

VCC czujnika musi być w jednej kolumnie z pinem **5V** płytki.

## hint:gnd-not-to-minus

GND czujnika musi być w jednej kolumnie z czarnym przewodem.

## hint:data-not-on-d2

DATA czujnika musi być w jednej kolumnie z pinem **D2** płytki.

## hint:no-reading

Płytka nie wypisała odczytu. Wciśnij **Uruchom**, poczekaj kilka sekund i sprawdź trzy przewody.

## hint:led-lit

Prąd diody LED nie jest jeszcze prawidłowy.

## hint:air-still-cool

Dioda LED nie świeci. Zaznacz czujnik i podnieś **Temperaturę** powyżej 28 °C, gdy obwód działa.

## deeper:dht11-or-dht22

DHT11 podaje całe stopnie, od 0 do 50 °C, i wilgotność od 20 do 90 %. DHT22 podaje dziesiąte części stopnia, od −40 do 80 °C, i wilgotność od 0 do 100 %. Oba potrzebują dwóch sekund między odczytami. Ich programy używają tej samej biblioteki, ale to ty mówisz jej, który masz.
