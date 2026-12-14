<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **module USB-série CH340** relie les broches série d'une carte à l'ordinateur. Branche-le en USB, et le moniteur série affiche ce que la carte envoie.

Croise les lignes. Le TXD du module va au RX de la carte, et son RXD va au TX de la carte. Relie aussi les masses.

Règle la vitesse en bauds dans ses réglages pour qu'elle corresponde au programme. Si elles ne correspondent pas, le texte sort en charabia.

Un cavalier choisit une logique en 5 V ou en 3,3 V. Les broches 5V et 3V3 peuvent aussi alimenter un petit circuit depuis l'USB.
