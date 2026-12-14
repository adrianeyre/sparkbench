## title

Kolorowe paski na małym TFT

## summary

Wyświetlacz TFT 1,8 cala pokazuje kolory. Podłącz go i narysuj trzy paski: czerwony, zielony i niebieski.

## complete

Trzy kolorowe paski. Każdy punkt dostaje 16 bitów: pięć na czerwony, sześć na zielony i pięć na niebieski. Każdy mały TFT z takim okablowaniem robi to samo, a zmienia się tylko biblioteka Programu.

## step:add-power

Płytka ma Program w **C**, który rysuje paski. Zaznacz płytkę, żeby go przeczytać.

Dodaj **TFT 1,8"**. Każdy TFT z szuflady **Części** ma te same piny, ale użyj tego. Połącz **GND** z **GND**. Połącz **VCC** i **LED** (podświetlenie) z **5V**. Potem pięć przewodów sygnałowych. **SCK** idzie do **D13**, a **MOSI** do **D11**. **CS** idzie do **D10**, **DC** do **D9**, a **RESET** do **D8**.

## step:run-it

Naciśnij **Uruchom**. Pojawiają się trzy kolorowe paski: czerwony, zielony i niebieski.

## tip:run-it

Naciśnij **Uruchom** i patrz na TFT.

## hint:needs-tft

Przeciągnij **TFT 1,8"** z szuflady **Części**.

## hint:tft-not-powered

TFT potrzebuje **GND** na **GND**, a **VCC** i **LED** obu na **5V**.

## hint:tft-not-wired

Sprawdź pięć przewodów sygnałowych: **SCK** do **D13**, **MOSI** do **D11**, **CS** do **D10**, **DC** do **D9** i **RESET** do **D8**.

## hint:tft-blank

Ekran nie pokazuje jeszcze pasków. Sprawdź, czy **SCK** i **MOSI** nie są zamienione, i naciśnij **Uruchom**.

## deeper:rgb565

Punkt koloru to 16 bitów: 5 na czerwony, 6 na zielony i 5 na niebieski. Zielony dostaje dodatkowy bit, bo nasze oczy najlepiej odróżniają odcienie zieleni. To daje 65 536 kolorów.
