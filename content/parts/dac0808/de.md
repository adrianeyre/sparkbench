<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **DAC0808** ist ein 8-Bit-Digital-Analog-Wandler (DAC). Er liest eine Zahl von 0 bis 255 an seinen Pins A1 bis A8, wobei A1 das höchstwertige Bit ist. Sein Pin IOUT zieht dann so viele 256stel des Referenzstroms. Der Referenzstrom ist der Strom, der über einen Widerstand in VREF(+) fließt, zum Beispiel 10 kΩ von 5 V für 0,5 mA.

Er ist ein Chip mit 16 Pins. VCC nimmt +5 V, und **VEE** braucht eine negative Versorgung, etwa −9 V. Dadurch kann IOUT bei 0 V arbeiten. IOUT liefert einen Strom, keine Spannung, also speist er meist den −-Eingang eines Operationsverstärkers. Ein Widerstand vom Ausgang des Operationsverstärkers zurück zu diesem Eingang macht aus dem Strom eine Spannung: 0,5 mA durch 5 kΩ sind 2,5 V.

Ein Board kann eine Zahl auf seine acht Pins schreiben und bekommt eine gleichmäßige Spannung heraus. Ändere die Zahl schnell, und er erzeugt Rampen, Dreiecke und Sinuswellen.
