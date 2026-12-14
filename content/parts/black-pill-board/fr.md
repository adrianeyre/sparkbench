<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **carte de type Black Pill** est une carte rapide en 3,3 V construite autour du STM32F411, une puce ARM Cortex-M4 qui tourne à 100 MHz. Elle ressemble à la carte de type Blue Pill, mais elle a une prise USB-C, plus de mémoire et un bouton utilisateur marqué KEY.

Ses broches sont nommées par port, comme PA0 et PB7. Les broches marquées FT acceptent 5 V ; les autres non. Sa LED bleue sur PC13 s'allume quand la broche est LOW, et son bouton KEY est relié à PA0.

Elle se programme en C ou en MicroPython, où les broches s'appellent par exemple "C13" ou "A0".
