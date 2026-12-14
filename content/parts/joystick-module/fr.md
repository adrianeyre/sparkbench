<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **module joystick** est un manche à pouce sur une petite carte. Sous le manche, il y a deux potentiomètres de 10 kΩ. L'un sert à gauche et droite, sur VRx. L'autre sert à bas et haut, sur VRy.

Quand le manche est au milieu, chaque sortie est à la moitié de l'alimentation, donc analogRead donne environ 512. Pousse-le à fond et la valeur passe près de 0 ou près de 1023.

Appuie sur le manche pour relier SW à GND. SW n'a pas de résistance de rappel, donc utilise INPUT_PULLUP.

Sur l'établi, fais glisser le manche pendant une exécution. Lâche-le et il revient au milieu.
