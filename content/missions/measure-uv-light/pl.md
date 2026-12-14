## title

Pomiar światła UV

## summary

VEML6070 mierzy światło ultrafioletowe, takie, które poparza skórę. Płytka odczytuje go przez I2C.

## complete

Twój miernik UV działa. VEML6070 wysyła płytce liczbę przez I2C. Im większy indeks UV, tym większa liczba. Moduł nie ma własnych rezystorów podciągających, więc dwa rezystory 4,7 kΩ utrzymują SDA i SCL w stanie wysokim.

## step:add-uv

Dodaj **Czujnik UV (VEML6070)**. Jego VIN idzie do pinu **5V** płytki, a GND przy czarnym przewodzie. Jego SDA idzie do **A4**, a SCL do **A5**, przy dwóch rezystorach 4,7 kΩ.

## step:read-uv

Wciśnij **Uruchom** i otwórz **Monitor szeregowy**. Płytka wypisuje poziom światła UV. Potem zaznacz czujnik i podnieś **Indeks UV** do 11. Poziom rośnie.

## tip:read-uv

Wciśnij **Uruchom**, potem zaznacz czujnik i podnieś **Indeks UV**.

## hint:needs-uv

Przeciągnij **Czujnik UV (VEML6070)** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń przewód, który je łączy.

## hint:vin-not-to-5v

VIN czujnika musi być w jednej kolumnie z pinem **5V** płytki.

## hint:gnd-not-to-minus

GND czujnika musi być w jednej kolumnie z czarnym przewodem.

## hint:sda-not-on-a4

SDA czujnika musi być w jednej kolumnie z pinem **A4** płytki.

## hint:scl-not-on-a5

SCL czujnika musi być w jednej kolumnie z pinem **A5** płytki.

## hint:no-reading

Płytka nie wypisała odczytu UV. Wciśnij **Uruchom** i sprawdź przewody od czujnika.

## hint:uv-not-raised

Poziom nie wzrósł. Zaznacz czujnik i podnieś **Indeks UV** do 11, gdy obwód działa.

## deeper:uv-index

Indeks UV sięga od 0 do 11 lub więcej. Do 2 jest niski. Od 3 do 5 jest umiarkowany: użyj kremu z filtrem. Od 8 do 10 jest bardzo wysoki. Czujnik widzi tylko światło UV, więc okno, które blokuje UV, ukrywa przed nim słońce.
