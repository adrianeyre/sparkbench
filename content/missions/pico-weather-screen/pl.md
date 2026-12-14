<!-- Mission 109. Words only: the circuit and checks are in pico-weather-screen.json. -->

## title

Ekran pogody na Pico w języku Python

## summary

Zbuduj mały ekran pogody: program w języku Python na płytce typu Pico odczytuje DHT22 i rysuje wynik na wyświetlaczu OLED.

## complete

Twój ekran pogody działa. Czujnik, wyświetlacz i kilka linijek kodu w języku Python: tak domowy termostat pokazuje ci, co dzieje się w pokoju.

## step:add-sensor

Na **płytce typu Pico** jest wgrany program w języku **Python**. Zaznacz płytkę, żeby go przeczytać. Co dwie sekundy program pyta czujnik **DHT22** o temperaturę i wilgotność (jak wilgotne jest powietrze), a potem rysuje je na ekranie.

Najpierw dodaj **DHT22**. Połącz jego **VCC** z **3V3**, jego **DATA** z **GP15**, a jego **GND** z **GND**.

## step:add-screen

Teraz dodaj **wyświetlacz OLED**. Komunikuje się przez **I2C**: dwa przewody, **SDA** do danych i **SCL** do zegara. Połącz **GND** z **GND**, **VCC** z **3V3**, **SCL** z **GP5** i **SDA** z **GP4**.

## step:run-it

Naciśnij **Uruchom**. Po chwili wyświetlacz pokazuje temperaturę i wilgotność. Zaznacz DHT22 i zmień jego wartość **Temperatura**: po dwóch sekundach wyświetlacz też się zmienia.

## tip:run-it

Naciśnij **Uruchom** i patrz na wyświetlacz OLED.

## hint:sensor-not-wired

DHT22 ma trzy przewody do połączenia: **VCC** do **3V3**, **DATA** do **GP15** i **GND** do **GND**. Jego trzeci pin zostaje pusty.

## hint:screen-not-wired

Wyświetlacz potrzebuje czterech przewodów: **GND** do **GND**, **VCC** do **3V3**, **SCL** do **GP5** i **SDA** do **GP4**. Sprawdź, czy SDA i SCL nie są zamienione.

## hint:screen-blank

Wyświetlacz jeszcze nie pokazuje odczytu. Poczekaj chwilę, niech obwód działa. Jeśli ekran dalej jest pusty, przeczytaj błąd pod kodem: podaje linijkę, która nie zadziałała.

## deeper:one-wire

DHT22 wysyła cały odczyt jednym przewodem DATA: 40 bitów z krótkich i długich impulsów. `sensor.measure()` prosi o odczyt i rozszyfrowuje impulsy. Czujnik potrzebuje około dwóch sekund między odczytami, więc program czeka dwie sekundy.

## deeper:i2c

Dzięki I2C wiele części może dzielić te same dwa przewody. Każda ma swój adres, a wyświetlacz odpowiada na 0x3C. Program nigdzie go nie podaje: `SSD1306_I2C` używa 0x3C, chyba że podasz inny.
