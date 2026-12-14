## title

Ein Ball auf dem SPI-OLED

## summary

Dieses OLED hat sieben Pins, nicht vier. Verdrahte es mit den SPI-Pins des Boards und lass einen Ball über den Bildschirm rollen.

## complete

Der Ball rollt. SPI nutzt eine Taktleitung und eine Datenleitung, dazu noch drei weitere: eine, um den Bildschirm auszuwählen, eine, die sagt „das ist ein Befehl oder ein Punkt“, und eine zum Zurücksetzen. Es ist schneller als I2C, braucht aber mehr Drähte.

## step:add-power

Das Board hat ein **C**-Programm, das einen Ball rollen lässt. Wähle das Board aus, um es zu lesen.

Füge das **OLED-Display (SPI, 7 Pins)** hinzu. Verbinde **GND** mit **GND** und **VCC** mit **5V**. Dann die fünf Signaldrähte. **SCK** (der Takt) geht an **D13** und **MOSI** (die Daten) an **D11**. **CS** geht an **D10**, **DC** an **D9** und **RES** an **D8**.

## step:run-it

Drücke **Start**. Der Ball rollt über den Bildschirm.

## tip:run-it

Drücke **Start** und sieh dir das OLED an.

## hint:needs-oled

Ziehe ein **OLED-Display (SPI, 7 Pins)** aus der Schublade **Bauteile**.

## hint:oled-not-powered

Das OLED braucht **GND** an **GND** und **VCC** an **5V**.

## hint:oled-not-wired

Prüfe die fünf Signaldrähte: **SCK** an **D13**, **MOSI** an **D11**, **CS** an **D10**, **DC** an **D9** und **RES** an **D8**.

## hint:oled-blank

Der Bildschirm zeigt noch nichts. Prüfe, ob **SCK** und **MOSI** nicht vertauscht sind, und drücke dann **Start**.

## deeper:spi

Bei SPI sendet das Board, der Master, Bits über MOSI, und ein Puls auf SCK sagt „lies jetzt eins“. Chip Select, CS, geht auf low, um nur diesen Bildschirm zu wecken, daher können sich mehrere Bauteile SCK und MOSI teilen.
