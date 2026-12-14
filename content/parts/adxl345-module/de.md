<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **ADXL345** ist ein dreiachsiger Beschleunigungssensor. Er spürt, in welche Richtung die Schwerkraft zieht, sodass eine Platine erkennen kann, wie stark er geneigt ist. Außerdem erkennt er von selbst ein kurzes Antippen oder Doppeltippen und setzt einen Interrupt-Pin.

Er sitzt auf einer kleinen Platine mit einer achtpoligen Stiftleiste: GND, VCC, CS, INT1, INT2, SDO, SDA und SCL. Mit CS auf HIGH (das Modul zieht es hoch) spricht er I2C: SDO auf LOW oder offen antwortet unter Adresse 0x53, SDO auf HIGH unter 0x1D. Ziehst du CS auf LOW, spricht er stattdessen SPI, mit SDA als Dateneingang, SDO als Datenausgang und SCL als Takt.

Sein Bereich ist ±2 g, ±4 g, ±8 g oder ±16 g, und im Modus mit voller Auflösung ist jede Stufe etwa 4 mg. Er eignet sich für Neigungsalarme, Tipp-Steuerungen, Wasserwaagen und Sturzmelder.
