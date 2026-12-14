<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **module USB-série FT232** relie les broches série d'une carte à l'ordinateur, comme un CH340. Ses broches sont dans l'ordre FTDI standard : GND, CTS, VCC, TXD, RXD, DTR.

TXD va au RX de la puce, et RXD va à son TX. Relie les masses.

DTR passe à l'état bas quand l'ordinateur ouvre le port. À travers un condensateur de 100 nF, il peut réinitialiser une puce de type Arduino pour qu'elle redémarre son programme.

Règle la vitesse en bauds dans ses réglages pour qu'elle corresponde au programme.
