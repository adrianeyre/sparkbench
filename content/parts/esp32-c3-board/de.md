<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **Platine im ESP32-C3-Stil** ist ein winziges 3,3-V-Board rund um den Chip ESP32-C3. Anders als der größere ESP32 hat sie einen RISC-V-Prozessorkern, WLAN und Bluetooth LE und eigenes USB, mit einer kleinen Keramikantenne an einem Ende.

Sie hat 13 GPIO-Pins, und GPIO 0 bis 4 können analoge Spannungen lesen. Die Taste BOOT ist mit GPIO 9 verbunden, also kann dein Programm sie als Taste lesen (gedrückt ist LOW). Ihre blaue LED hängt an GPIO 8 und leuchtet, wenn dieser Pin auf LOW ist. Halte 5-V-Signale von ihren Pins fern.

Nutze sie in C oder MicroPython für kleine WLAN-Geräte, etwa eine Klingeltaste, die eine Nachricht ans Netzwerk schickt. In Sparkbench ist das Netzwerk ein simuliertes in deinem Browser.
