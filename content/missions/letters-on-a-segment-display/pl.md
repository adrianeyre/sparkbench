## title

Litery na wyświetlaczu segmentowym

## summary

Siedem segmentów potrafi narysować tylko kilka liter. Wyświetlacz 14-segmentowy potrafi literować prawdziwe słowa. Spraw, żeby powiedział COOL.

## complete

Wyświetlacz literuje COOL. Czternaście segmentów na znak wystarcza na cały alfabet, a mały układ z tyłu, HT16K33, przyjmuje litery przez I2C.

## step:add-display

Płytka ma Program w **C**, który pisze cztery litery. Zaznacz płytkę, żeby go przeczytać.

Dodaj **wyświetlacz 14-segmentowy**. Połącz **GND** z **GND**, **VCC** z **5V**, **SDA** z **A4** i **SCL** z **A5**.

## step:run-it

Naciśnij **Uruchom**. Wyświetlacz literuje **COOL**. Zmień literę w Programie i uruchom go jeszcze raz.

## tip:run-it

Naciśnij **Uruchom** i odczytaj wyświetlacz.

## hint:needs-display

Przeciągnij **wyświetlacz 14-segmentowy** z szuflady **Części**.

## hint:display-not-wired

Wyświetlacz potrzebuje czterech przewodów: **GND** do **GND**, **VCC** do **5V**, **SDA** do **A4** i **SCL** do **A5**.

## hint:display-dark

Wyświetlacz jest ciemny. Sprawdź, czy **SDA** i **SCL** nie są zamienione. Program szuka go pod adresem 0x70, więc zostaw w spokoju jego ustawienie **Adres**.

## deeper:address

W I2C każda część ma adres, jak numer domu. Ten wyświetlacz zaczyna od 0x70, a jego pola lutownicze mogą przesunąć go aż do 0x77. Program musi zapytać o właściwy numer, bo inaczej nikt nie odpowie.
