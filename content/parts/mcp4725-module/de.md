<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **MCP4725** ist ein Digital-Analog-Wandler. Eine Platine schickt ihm über I2C eine Zahl von 0 bis 4095, und **OUT** gibt eine stabile Spannung von 0 V bis zur Versorgungsspannung in 4096 Stufen aus. Bei 5 V ist jede Stufe etwa 1,2 mV.

Er kann die Zahl auch in seinem eigenen EEPROM speichern. Dann startet er bei jedem Einschalten mit dieser Spannung, noch bevor eine Platine mit ihm gesprochen hat. Das Speichern dauert etwa 25 ms.

**A0** wählt zwischen zwei Adressen: 0x62, wenn es auf LOW liegt (wie das Modul es liefert), und 0x63, wenn es auf HIGH liegt. Das Modul hat eigene Pull-ups an SDA und SCL. Er läuft mit 2,7 V bis 5,5 V.

Man nutzt ihn, um feste Spannungen, langsame Kurvenformen und Testsignale für analoge Schaltungen zu erzeugen.
