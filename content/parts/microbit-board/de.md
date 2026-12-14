<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Board im micro:bit-Stil** ist ein 3,3-V-Board, das zum Lernen gemacht ist. Vorn hat es 25 rote LEDs in einem 5 × 5-Raster und zwei Tasten, A und B. Darin stecken ein Beschleunigungssensor, der Neigung und Schütteln spürt, ein Kompass und ein Temperatursensor. Während eines Starts stellst du Neigung, Schütteln, Kompassrichtung und Temperatur mit seinen Reizen ein.

Seine Pins sind goldene Flächen am unteren Rand. Die großen Ringe, 0, 1, 2, 3V und GND, lassen sich leicht verdrahten; die kleinen Flächen sind die anderen Pins. Es liegt auf der Werkbank neben der Steckplatine. Halte 5 V von seinen Pins fern.

Du programmierst es in MicroPython: Beginne mit `from microbit import *`, dann `display.show(Image.HEART)`, `button_a.is_pressed()` oder `accelerometer.get_x()`.
