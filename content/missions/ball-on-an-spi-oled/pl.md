## title

Piłka na OLED-zie SPI

## summary

Ten OLED ma siedem pinów, a nie cztery. Podłącz go do pinów SPI płytki i potocz piłkę po ekranie.

## complete

Piłka się toczy. SPI używa przewodu zegara i przewodu danych, a do tego jeszcze trzech: jednego do wyboru ekranu, jednego do powiedzenia „to jest polecenie albo punkt” i jednego do resetu. Jest szybsze niż I2C, ale potrzebuje więcej przewodów.

## step:add-power

Płytka ma program w **C**, który toczy piłkę. Zaznacz płytkę, żeby go przeczytać.

Dodaj **Wyświetlacz OLED (SPI, 7 pinów)**. Połącz **GND** z **GND**, a **VCC** z **5V**. Potem pięć przewodów sygnałowych. **SCK** (zegar) idzie do **D13**, a **MOSI** (dane) do **D11**. **CS** idzie do **D10**, **DC** do **D9**, a **RES** do **D8**.

## step:run-it

Wciśnij **Uruchom**. Piłka toczy się po ekranie.

## tip:run-it

Wciśnij **Uruchom** i patrz na OLED.

## hint:needs-oled

Przeciągnij **Wyświetlacz OLED (SPI, 7 pinów)** z szuflady **Części**.

## hint:oled-not-powered

OLED potrzebuje **GND** na **GND** i **VCC** na **5V**.

## hint:oled-not-wired

Sprawdź pięć przewodów sygnałowych: **SCK** do **D13**, **MOSI** do **D11**, **CS** do **D10**, **DC** do **D9** i **RES** do **D8**.

## hint:oled-blank

Ekran jeszcze niczego nie pokazuje. Sprawdź, czy **SCK** i **MOSI** nie są zamienione, a potem wciśnij **Uruchom**.

## deeper:spi

W SPI płytka, czyli master, wysyła bity przez MOSI, a jeden impuls na SCK mówi „odczytaj jeden teraz”. Wybór układu, CS, przechodzi w stan niski, żeby obudzić tylko ten ekran, więc kilka elementów może dzielić SCK i MOSI.
