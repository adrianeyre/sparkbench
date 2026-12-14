<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **IRF540N** ist ein großer N-Kanal-MOSFET, der Lasten bis 100 V schalten kann. Er ist kein Logic-Level-Bauteil.

Er steckt in einem TO-220-Gehäuse mit einer Metalllasche. Mit der Schrift zu dir und den Beinchen nach unten sind die Beinchen Gate, Drain und Source. Die Metalllasche ist mit dem Drain verbunden.

Und jetzt der Haken. Er braucht etwa 10 V am Gate, um ganz einzuschalten. Von einem 5-V- oder 3,3-V-Board-Pin ist er nur halb an, verschwendet also Leistung und wird heiß. Steuere ihn mit 10 V oder 12 V an oder nimm einen Logic-Level-MOSFET wie den IRLZ44N.
