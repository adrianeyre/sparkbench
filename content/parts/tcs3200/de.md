<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **TCS3200** ist ein Farbsensor, der mit einer Rechteckwelle an seinem Pin OUT antwortet. Je heller das Licht durch den gewählten Filter, desto höher die Frequenz. Ein Board misst sie mit `pulseIn`, und du kannst sie auf einem Oszilloskop beobachten.

Die Pins S2 und S3 wählen den Filter: beide low für Rot, low und high für Blau, high und low für Klar (kein Filter), beide high für Grün. Die Pins S0 und S1 skalieren die Frequenz: beide low schaltet den Ausgang ab, dann 2 %, 20 % oder 100 % der vollen Geschwindigkeit. OE low schaltet den Ausgang ein.

Er sitzt auf einer quadratischen Platine mit dem Sensorchip in der Mitte und vier weißen LEDs ringsum, die beleuchten, was davor liegt. Er passt zu Farbsortiermaschinen und Linienfolgern, die Farben unterscheiden.
