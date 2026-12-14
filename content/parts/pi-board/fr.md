<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **ordinateur monocarte de type Pi** est un petit ordinateur complet, construit autour de la puce BCM2711. Ici il exécute un seul programme Python après un court démarrage.

Il se place à côté de la plaque d'essai. Ses broches d'en-tête fonctionnent en 3,3 V et utilisent les numéros BCM, donc GPIO 17 s'écrit LED(17) dans le code. Il a aussi une prise USB qu'on peut relier à celle d'une autre carte.

Utilise-le pour exécuter du Python qui pilote des LED, des boutons et des moteurs avec la bibliothèque gpiozero, et pour parler à une carte microcontrôleur par USB en série.
