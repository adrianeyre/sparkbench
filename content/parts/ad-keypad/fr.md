<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **clavier AD** met 5 boutons sur une seule broche analogique. Une chaîne de résistances se cache derrière les boutons, donc chaque bouton tire OUT vers sa propre tension.

Sans bouton pressé, OUT est à la tension d'alimentation et analogRead donne 1023. Le bouton 1 la tire presque à 0. Les autres boutons donnent environ 145, 330, 505 et 740. Le programme lit OUT et regarde dans quelle plage tombe la valeur.

Si deux boutons sont pressés ensemble, celui qui est le plus près du début de la chaîne l'emporte.

Sur l'établi, appuie sur un bouton pendant une exécution pour le maintenir enfoncé.
