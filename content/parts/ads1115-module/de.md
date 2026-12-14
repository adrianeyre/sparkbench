<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **ADS1115** ist ein Analog-Digital-Wandler mit 16-Bit-Ergebnissen. Er misst jeden seiner vier Eingänge, **A0** bis **A3**, gegen Masse oder einen Eingang gegen einen anderen und schickt das Ergebnis über I2C an eine Platine.

Eine Verstärkungseinstellung legt den Messbereich fest, von ±6,144 V bis hinunter zu ±0,256 V, sodass auch kleine Spannungen fein gemessen werden können. Ein Eingang kann nie über die Versorgungsspannung oder unter Masse gehen, egal welche Verstärkung gewählt ist. Er wandelt 8- bis 860-mal pro Sekunde: Je langsamer, desto weniger Rauschen.

**ADDR** legt die Adresse fest: offen oder an GND für 0x48, an VDD für 0x49, an SDA für 0x4A und an SCL für 0x4B. **ALRT** kann melden, wenn ein Messwert bereit ist oder eine Grenze überschreitet. Das Modul hat eigene Pull-ups an SDA und SCL. Es läuft mit 2 V bis 5,5 V.

Man nutzt ihn für präzise Messungen von Sensoren, Batterien und Brücken und um Platinen ohne analoge Eingänge welche zu geben.
