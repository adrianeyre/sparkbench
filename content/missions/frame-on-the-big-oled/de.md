## title

Ein Rahmen auf dem großen OLED

## summary

Das 1,3-Zoll-OLED sieht aus wie die kleinen, hat aber einen anderen Chip darin. Verdrahte es und zeichne einen Rahmen, einen Kreis und eine Beschriftung.

## complete

Das Bild sitzt in der Mitte. Das Display hat einen SH1106-Chip, also nutzt das Programm die SH1106-Bibliothek. Die ältere Bibliothek würde dasselbe Bild etwas zur Seite versetzt zeichnen.

## step:add-oled

Das Board hat ein **C**-Programm, das einen Rahmen und einen Kreis zeichnet. Wähle das Board aus, um es zu lesen.

Füge das **OLED-Display 1,3" (SH1106)** hinzu. Verbinde **GND** mit **GND**, **VCC** mit **5V**, **SDA** mit **A4** und **SCL** mit **A5**.

## step:run-it

Drücke **Start**. Der Rahmen passt zum Display, mit dem Kreis und dem Wort **SH1106** in der Mitte.

## tip:run-it

Drücke **Start** und sieh dir das OLED an.

## hint:needs-oled

Ziehe ein **OLED-Display 1,3" (SH1106)** aus der Schublade **Bauteile**.

## hint:oled-not-wired

Das OLED braucht vier Drähte: **GND** an **GND**, **VCC** an **5V**, **SDA** an **A4** und **SCL** an **A5**.

## hint:oled-blank

Das Display zeigt noch keine Beschriftung. Prüfe, dass **SDA** und **SCL** nicht vertauscht sind, und drücke dann **Start**.

## deeper:chips

Der SSD1306-Chip hat 128 Spalten Speicher. Der SH1106 hat 132, und das Display zeigt die mittleren 128. Ein Programm für den falschen Chip beginnt zwei Spalten zu früh, also verschiebt sich das Bild. Deshalb nennt das Programm seinen Chip.
