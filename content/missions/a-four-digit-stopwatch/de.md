## title

Eine vierstellige Stoppuhr

## summary

Zähle Minuten und Sekunden auf einer vierstelligen Anzeige mit Doppelpunkt in der Mitte. Sie hat nur zwei Signaldrähte.

## complete

Die Stoppuhr zählt. Die zwei Drähte sehen nach I2C aus, sind es aber nicht: Der TM1637-Chip hat sein eigenes einfaches Signal, also gehen zwei beliebige Pins am Board.

## step:add-display

Das Board hat ein **C**-Programm, das die Sekunden seit dem Start zählt. Wähle das Board aus, um es zu lesen.

Füge die **4-stellige TM1637-Anzeige** hinzu. Verbinde **GND** mit **GND**, **VCC** mit **5V**, **CLK** mit **D2** und **DIO** mit **D3**.

## step:run-it

Drücke **Start**. Die Ziffern zählen hoch, mit einem Doppelpunkt zwischen Minuten und Sekunden.

## tip:run-it

Drücke **Start** und schau auf die Ziffern.

## hint:needs-display

Ziehe eine **4-stellige TM1637-Anzeige** aus der Schublade **Bauteile**.

## hint:display-not-wired

Die Anzeige braucht vier Drähte: **GND** an **GND**, **VCC** an **5V**, **CLK** an **D2** und **DIO** an **D3**.

## hint:display-dark

Die Anzeige ist dunkel. Prüfe, ob **CLK** und **DIO** vertauscht sind, und drücke dann **Start**.

## deeper:segments

Jede Ziffer besteht aus sieben Segmenten plus einem Punkt. Der Chip hält alle Segmente für dich am Leuchten, eine Ziffer nach der anderen, sehr schnell. Das Board schickt nur ab und zu eine Zahl. Der Doppelpunkt ist nur ein weiteres Segment, das durch ein Bit in der Zahl eingeschaltet wird.
