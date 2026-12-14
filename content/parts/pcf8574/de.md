<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **PCF8574** gibt einer Platine über I2C acht weitere Pins, **P0** bis **P7**. Die Platine schreibt ein Byte, um alle acht auf einmal zu setzen, und liest ein Byte, um alle zu sehen.

Ein Pin, der auf 0 gesetzt ist, zieht hart nach Masse und kann so den Strom einer LED aufnehmen, die an der Versorgung hängt. Ein Pin, der auf 1 gesetzt ist, ist nur ein schwacher Pull-up, sodass ein Taster nach Masse ihn auf LOW ziehen kann und die Platine ihn als Eingang liest. Deshalb beginnt jeder Pin bei 1 und deshalb leuchten LEDs daran, wenn der Pin 0 ist.

**A0**, **A1** und **A2** legen seine Adresse von 0x20 bis 0x27 fest, sodass sich acht einen Bus teilen können. **INT** geht auf LOW, wenn sich ein Eingang ändert, bis die Platine die Pins liest. Er läuft mit 2,5 V bis 6 V.

Er ist der Chip auf dem Rucksack hinter den meisten Zeichen-LCDs und wird für zusätzliche Taster, LEDs und Tastenfelder genutzt.
