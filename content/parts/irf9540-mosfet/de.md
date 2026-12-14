<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **IRF9540** ist ein P-Kanal-MOSFET. Er arbeitet andersherum als ein N-Kanal-MOSFET. Er schaltet ein, wenn sein Gate deutlich unter seine Source gezogen wird. Damit schaltet er die Plusseite einer Last. Das nennt man High-Side-Schalten.

Er steckt in einem TO-220-Gehäuse mit einer Metalllasche. Mit der Schrift zu dir und den Beinchen nach unten sind die Beinchen Gate, Drain und Source. Die Metalllasche ist mit dem Drain verbunden.

Verbinde die Source mit + und setze die Last vom Drain nach Masse. Ein Widerstand vom Gate zur Source hält ihn aus. Zieh das Gate etwa 10 V tiefer, um ihn einzuschalten.

Ein Board-Pin schafft das nicht allein, wenn die Versorgung über der eigenen Spannung des Boards liegt. Nimm einen kleinen N-Kanal-MOSFET oder einen NPN-Transistor, um das Gate herunterzuziehen.
