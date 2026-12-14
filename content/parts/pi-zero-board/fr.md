<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **carte de type Pi Zero** est un minuscule ordinateur monocarte : un ordinateur complet, avec le Wi-Fi, sur une carte de la taille d'un chewing-gum. Elle a le même connecteur à 40 broches que l'ordinateur de type Pi, avec des broches GPIO en 3,3 V numérotées par leurs numéros BCM.

Elle exécute un programme Python après un court démarrage, un peu plus lent que sur l'ordinateur de type Pi plus grand. Pilote des LED, des boutons et des moteurs avec `gpiozero`, et accède au réseau avec `requests`. Elle n'a pas d'entrées analogiques, et ses broches ne doivent jamais recevoir 5 V.

Elle se pose sur l'établi à côté de la plaque d'essai. Dans Sparkbench, le réseau est un faux réseau à l'intérieur de ton navigateur.
