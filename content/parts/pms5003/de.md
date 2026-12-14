<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **PMS5003** zählt die Teilchen in der Luft. Ein kleiner Lüfter zieht Luft durch sein Metallgehäuse an einem Laser vorbei, und ein Lichtsensor zählt die Blitze, wenn Staub-, Rauch- und Pollenkörnchen hindurchschweben. Aus den Zählungen berechnet er PM1.0, PM2.5 und PM10: die Masse der Teilchen, die kleiner als 1, 2,5 und 10 tausendstel Millimeter sind, in jedem Kubikmeter (µg/m³).

Er schickt einmal pro Sekunde (aktiver Modus) oder auf Anfrage (passiver Modus) eine 32-Byte-Nachricht seriell mit 9600 Baud. Sein Lüfter braucht 5 V, aber seine seriellen Pins nutzen 3,3 V. SET auf low schickt ihn schlafen; RESET auf low startet ihn neu. Nach dem Einschalten oder Aufwachen braucht der Lüfter etwa 30 Sekunden, bis er gleichmäßig läuft und die Messwerte stimmen.

Er passt zu Luftqualitätsmessern, die vor Rauch, Pollen oder Abgasen warnen.
