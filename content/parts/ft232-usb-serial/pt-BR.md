<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **módulo USB-serial FT232** liga os pinos serial de uma placa ao computador, como um CH340. Seus pinos estão na ordem padrão FTDI: GND, CTS, VCC, TXD, RXD, DTR.

TXD vai no RX do chip, e RXD vai no TX dele. Ligue os terras.

DTR vai a nível baixo quando o computador abre a porta. Por um capacitor de 100 nF, ele pode resetar um chip estilo Arduino para que ele comece o programa de novo.

Defina a taxa de baud nos Ajustes dele igual à do programa.
