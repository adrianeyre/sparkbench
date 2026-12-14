## title

Zmierz diodę LED układem INA219

## summary

INA219 siedzi na ścieżce zasilania i podaje płytce napięcie, prąd i moc. Zmierz nim diodę LED.

## complete

Twój miernik mocy działa. Cały prąd diody LED płynie przez maleńki rezystor bocznikowy w środku INA219. Układ mierzy małe napięcie na nim i oblicza prąd. Przekazuje płytce wolty, miliampery i miliwaty przez I2C.

## step:add-meter

Dodaj **czujnik prądu i napięcia INA219**. Jego VCC idzie do pinu **5V** płytki, a GND przy czarnym przewodzie. Jego SDA idzie do **A4**, a SCL do **A5**. Jego VIN+ idzie przy czerwonym przewodzie, a VIN− do rezystora, tak by prąd diody LED płynął przez niego.

## step:read-power

Naciśnij **Uruchom** i otwórz **Monitor szeregowy**. Płytka wypisuje wolty, miliampery i miliwaty. Dioda LED pobiera około 20 mA.

## tip:read-power

Naciśnij **Uruchom** i otwórz **Monitor szeregowy**.

## hint:needs-meter

Przeciągnij **czujnik prądu i napięcia INA219** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:vcc-not-to-5v

VCC miernika musi dzielić kolumnę z pinem **5V** płytki.

## hint:gnd-not-to-minus

GND miernika musi dzielić kolumnę z czarnym przewodem.

## hint:sda-not-on-a4

SDA miernika musi dzielić kolumnę z pinem **A4** płytki.

## hint:scl-not-on-a5

SCL miernika musi dzielić kolumnę z pinem **A5** płytki.

## hint:vinp-not-to-plus

VIN+ miernika musi dzielić kolumnę z czerwonym przewodem.

## hint:vinm-not-to-load

VIN− miernika musi dzielić kolumnę z rezystorem 330 Ω.

## hint:no-reading

Płytka nie wypisała żadnego odczytu. Naciśnij **Uruchom** i sprawdź przewody od miernika.

## hint:led-lit

Prąd diody LED nie jest jeszcze właściwy.

## hint:led-not-fed

Prąd nie dociera do diody LED. Miernik musi siedzieć między czerwonym przewodem a rezystorem.

## deeper:shunt-resistor

INA219 ma rezystor bocznikowy 0,1 Ω. 20 mA przez 0,1 Ω daje spadek tylko 2 mV. Wzmacniacz układu jest dość czuły, by to odczytać, i wysyła odpowiedź jako liczbę przez I2C. Ponieważ miernik siedzi na ścieżce zasilania, musi przenosić cały prąd obciążenia.
