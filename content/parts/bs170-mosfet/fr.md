<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **BS170** est un petit MOSFET canal N, très proche du 2N7000. Il peut commuter jusqu'à 500 mA, donc il peut faire tourner un petit moteur ou allumer une bande de LED.

Il a un petit corps noir avec une face plate. Face plate vers toi et pattes vers le bas, les pattes sont le drain, la grille et la source.

Attention : c'est l'inverse du 2N7000. Le drain et la source échangent leurs places. Si tu remplaces l'un par l'autre, retourne-le aussi.

Relie la source à la masse et mets la charge entre le drain et le +. Une résistance de 10 kΩ entre la grille et la source le garde bloqué quand rien ne commande la grille.
