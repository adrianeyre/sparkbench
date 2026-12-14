<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **UV-Sensor** misst ultraviolettes Licht, den Teil des Sonnenlichts, der Sonnenbrand verursacht. Dieser ist eine kleine Platine mit dem Chip VEML6070, der das UV-Licht zählt, das auf sein kleines Fenster fällt, und den Zählwert als Zahl ausgibt. Ein höherer Zählwert bedeutet einen höheren UV-Index.

Seine Pins sind VIN, GND, SCL, SDA und ACK. Er spricht über I2C und nutzt die Adressen 0x38 und 0x39. Diese Platine hat keine Pull-up-Widerstände, SDA und SCL brauchen also je einen Widerstand zur Versorgung (4,7 kΩ ist üblich). Die Integrationszeit, per Befehl vom Board gesetzt, ist, wie lange der Chip für jede Messung zählt: Eine längere Zeit gibt größere, empfindlichere Werte, die aber langsamer kommen. ACK ist ein Alarmausgang, den du unverbunden lassen kannst.

Er wird in Wetterstationen und tragbaren UV-Messgeräten verwendet, um zu warnen, wann es Zeit ist, Schatten zu suchen.
