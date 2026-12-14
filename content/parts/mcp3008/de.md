<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **MCP3008** ist ein Analog-Digital-Wandler (ADC) mit acht Eingängen. Er misst die Spannung an jedem seiner Kanäle, CH0 bis CH7, als Zahl von 0 bis 1023, wobei 1023 die Spannung an seinem Pin VREF ist. Er schickt diese Zahl über SPI an ein Board. Zwei Kanäle können auch als Paar gelesen werden, um den Unterschied zwischen ihnen zu messen.

Er ist ein Chip mit 16 Pins und einer Kerbe am Ende von Pin 1. Die acht Kanäle liegen an einer Seite. An der anderen Seite liegen seine Versorgung (VDD und VREF, dann AGND und DGND) und seine vier SPI-Pins: CLK, DOUT, DIN und CS. Eine Messung beginnt, wenn CS auf LOW geht und ein Startbit an DIN ankommt. Die Antwort kommt auf DOUT zurück, ein Bit pro Takt.

Er gibt einem Board ohne analoge Eingänge, wie dem Computer im Pi-Stil, acht davon. Nutze ihn für Drehknöpfe, Joysticks und Licht- oder Temperatursensoren. Versorge ihn bei einem 3,3-V-Board mit 3,3 V, damit DOUT nie über das hinausgeht, was die Pins des Boards vertragen.
