<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **74HC138** est un décodeur 3 vers 8. Il a trois entrées d'adresse, A0 à A2, et huit sorties, Ȳ0 à Ȳ7.

L'adresse est un nombre de 0 à 7. La sortie qui porte ce numéro passe à l'état bas, et toutes les autres restent à l'état haut. Trois broches peuvent ainsi choisir une chose parmi huit.

Il ne marche que quand Ē1 et Ē2 sont à l'état bas et E3 à l'état haut. Sinon, toutes les sorties sont à l'état haut.

Une LED reliée du + à une sortie à travers une résistance s'allume quand cette sortie est choisie. Il fonctionne de 2 V à 6 V.
