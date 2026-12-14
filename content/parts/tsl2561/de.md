<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **TSL2561** ist ein Lichtsensor, der in Lux misst, der Einheit dafür, wie hell Licht für Menschen aussieht. Darin sitzen zwei Fotodioden: Eine sieht sichtbares und infrarotes Licht, die andere nur Infrarot. Zieht man das eine vom anderen ab, bleibt das Licht übrig, das das Auge sieht, deshalb misst er unter Sonnenlicht, Glühbirnen und LEDs gleichermaßen richtig.

Die kleine Platine hat sechs Pins: VCC, GND, SCL, SDA, ADDR und INT. Sie hat keinen Spannungsregler, also braucht sie **3,3 V**: 5 V beschädigen sie. ADDR wählt die I2C-Adresse: mit GND verbunden ist sie 0x29, offen gelassen 0x39 und mit VCC verbunden 0x49, sodass sich bis zu drei einen Bus teilen. INT geht auf low, wenn das Licht ein Fenster verlässt, das das Board einstellt.

Er passt zu Belichtungsmessern, Lampen, die in der Dämmerung angehen, und Bildschirmen, die im Dunkeln dimmen.
