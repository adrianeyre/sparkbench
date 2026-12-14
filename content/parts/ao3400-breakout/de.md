<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **AO3400** ist ein winziger N-Kanal-MOSFET. Er ist so klein, dass er auf einer kleinen Breakout-Platine sitzt, damit du ihn wie ein größeres Bauteil einstecken kannst. Seine Stiftleisten-Pins sind Gate, Source und Drain.

Er schaltet schon mit 2,5 V am Gate ganz ein. Damit passt er gut zu 3,3-V-Boards wie einem ESP32 oder einem Pico. Er kann ein paar Ampere schalten.

Verbinde die Source mit Masse und setze die Last zwischen Drain und +. Setze einen 10-kΩ-Widerstand vom Gate zur Source.

Halte das Gate unter 12 V, sonst geht das dünne Gate im Inneren kaputt.
