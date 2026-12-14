<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **encodeur rotatif** est un bouton qui tourne sans fin, sans butée. Il fait un clic en tournant. Chaque clic est un **cran**.

À l'intérieur, il y a deux contacts d'interrupteur. Quand tu tournes d'un clic, les broches CLK et DT passent à LOW puis reviennent à HIGH, l'une juste avant l'autre. Celle qui change en premier indique au programme dans quel sens tu as tourné. C'est ce qu'on appelle un signal en **quadrature**. La carte a des résistances de rappel de 10 kΩ sur CLK et DT, donc câble aussi + et GND.

Appuie sur le bouton et la broche SW est reliée à GND. SW n'a pas de résistance de rappel, donc utilise INPUT_PULLUP.

Sur l'Établi, fais glisser le bouton ou fais défiler la molette dessus pendant une exécution pour le tourner d'un clic à la fois. La bibliothèque Encoder compte quatre pas par clic.
