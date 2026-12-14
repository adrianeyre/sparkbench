<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **CD4013** enthält zwei D-Flipflops. Jedes merkt sich ein Bit.

Geht CLK von low auf high, kopiert Q den Wert von D. Zu jeder anderen Zeit behält Q seinen Wert. Q̄ ist immer das Gegenteil von Q.

SET und RST wirken sofort, ohne den Takt. Ein high an SET macht Q high, und ein high an RST macht es low. Lege sie an −, wenn du sie nicht nutzt.

Verbinde Q̄ mit D, und jeder Taktimpuls kippt Q um. Das teilt den Takt durch 2 oder ergibt einen Schalter, der beim ersten Drücken an- und beim zweiten ausschaltet. Er ist ein CMOS-Chip, der mit 3 V bis 15 V läuft.
