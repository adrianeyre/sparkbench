<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **module IRF520** est un MOSFET sur une petite carte. Il commute un moteur, une lampe ou une bande de LED.

Relie SIG à une broche de la carte et GND à GND. Relie ton alimentation à VIN et GND, et la charge à V+ et V−.

L'IRF520 a besoin d'environ 5 V sur SIG pour conduire à fond. Depuis une carte en 3,3 V, il conduit à peine : seuls quelques milliampères passent et le moteur bouge à peine. Pour une carte en 3,3 V, utilise plutôt un MOSFET à niveau logique.

Sa LED montre quand SIG est actif.
