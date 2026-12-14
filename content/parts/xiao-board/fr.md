<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **carte de type XIAO** est une carte en 3,3 V de la taille d'un pouce, construite autour du SAMD21, une puce ARM. Elle a 11 broches, de D0 à D10, le long de deux bords, avec des demi-trous pour qu'elle puisse aussi être soudée à plat sur une autre carte.

La broche A0 (D0) est un **DAC** : analogWrite dessus donne une vraie tension de 0 à 3,3 V. Toutes les autres broches peuvent lire des tensions analogiques, et la plupart peuvent faire du PWM.

Elle se programme en C ou en MicroPython, qui nomme ses broches de A0_D0 à A10_D10. Sa LED utilisateur jaune s'allume quand sa broche est LOW. Ses broches n'acceptent que 3,3 V.
