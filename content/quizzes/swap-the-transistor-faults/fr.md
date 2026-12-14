## title

Pannes en changeant le transistor

## summary

Un interrupteur devrait allumer un transistor et sa LED. Trouve ce qui l’en empêche.

## question:bc337-emitter-to-plus

L’interrupteur du BC337 est allumé, mais la LED reste sombre. Quel fil est sur le mauvais rail?

## hint:bc337-emitter-to-plus

L’émetteur d’un transistor NPN doit aller au rail −.

## explain:bc337-emitter-to-plus

Le fil de l’émetteur va au rail +. Un transistor NPN a besoin de son émetteur sur −, donc il ne peut jamais s’allumer.

## question:bc548-base-loose

L’interrupteur du BC548 est allumé, mais la LED reste sombre. Quelle pièce est au mauvais endroit?

## hint:bc548-base-loose

Suis le chemin de l’interrupteur à la patte du milieu du transistor.

## explain:bc548-base-loose

Une patte de la résistance de base est dans une rangée à part. Aucun courant n’atteint la base, donc le transistor reste éteint.

## question:tip31c-too-big

L’interrupteur du TIP31C est allumé, mais la LED est bien trop faible. Quelle pièce est mauvaise?

## hint:tip31c-too-big

Lis la valeur de la résistance de base.

## explain:tip31c-too-big

La résistance de base fait 10 MΩ. Le courant de base est minuscule, donc même un transistor de puissance laisse passer bien trop peu de courant. Environ 1 kΩ le rend entièrement passant.

## question:bc557-emitter-to-minus

L’interrupteur du BC557 PNP est allumé, mais la LED reste sombre. Quel fil est sur le mauvais rail?

## hint:bc557-emitter-to-minus

L’émetteur d’un transistor PNP va au rail +.

## explain:bc557-emitter-to-minus

Le fil de l’émetteur va au rail −. Un transistor PNP a besoin de son émetteur sur +, donc aucun courant ne peut circuler.

## question:tip32c-switch-unplugged

L’interrupteur du TIP32C PNP est allumé, mais la LED reste sombre. Quel fil est mauvais?

## hint:tip32c-switch-unplugged

L’interrupteur doit tirer la base vers le rail −.

## explain:tip32c-switch-unplugged

Le fil de l’interrupteur vers le rail − est une colonne plus loin. Rien ne tire la base vers le bas, donc le transistor PNP reste éteint.

## question:tip127-led-backwards

Le TIP127 s’allume, mais la LED reste sombre. Qu’est-ce qui ne va pas?

## hint:tip127-led-backwards

Vérifie dans quel sens la LED est tournée.

## explain:tip127-led-backwards

La LED est à l’envers. Sa patte courte doit aller au rail −.
