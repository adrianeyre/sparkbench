<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **adaptateur USB-série** (souvent appelé adaptateur FTDI, d'après la puce d'un fabricant) transforme l'USB de l'ordinateur en port série. Il te permet de téléverser des programmes sur une carte qui n'a pas d'USB à elle, comme la carte de type Pro Mini, et d'utiliser le moniteur série avec elle.

Branche-le en croisant : le **TXD** de l'adaptateur (ce qu'il envoie) au RX de la carte, son **RXD** (ce qu'il reçoit) au TX de la carte, et **GND** à GND. Son VCC peut alimenter la carte. Un réglage de cavalier choisit 5 V ou 3,3 V pour VCC et pour les niveaux des signaux : accorde-le à la carte, car du 5 V dans une carte en 3,3 V l'abîme.

Sa broche DTR passe à LOW quand l'ordinateur ouvre le port, ce qui réinitialise la carte, prête pour un nouveau programme.
