<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **2N7000** est un petit MOSFET canal N. C'est un interrupteur qu'une tension allume. Quelques volts sur sa grille laissent passer jusqu'à 200 mA du drain vers la source. La grille ne prend presque pas de courant.

Il a un petit corps noir avec une face plate. Face plate vers toi et pattes vers le bas, les pattes sont la source, la grille et le drain. Relie la source à la masse et mets la charge entre le drain et le +.

Utilise-le pour commuter des LED, des relais et des buzzers depuis une broche d'une carte, ou pour faire passer un signal d'une tension à une autre.

Il lui faut environ 4,5 V sur la grille pour conduire à fond. Avec moins, il ne conduit qu'en partie. Ajoute une résistance de 10 kΩ entre la grille et la source, pour que la grille ne flotte jamais.
