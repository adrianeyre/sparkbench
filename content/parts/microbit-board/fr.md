<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **carte de type micro:bit** est une carte en 3,3 V faite pour apprendre. Sur sa face avant, il y a 25 LED rouges en grille de 5 × 5 et deux boutons, A et B. À l'intérieur, il y a un accéléromètre, qui sent l'inclinaison et les secousses, une boussole et un capteur de température. Pendant une exécution, tu règles l'inclinaison, les secousses, le cap de la boussole et la température avec ses stimuli.

Ses broches sont des pastilles dorées le long du bord du bas. Les grands anneaux, 0, 1, 2, 3V et GND, sont les plus faciles à câbler ; les petites pastilles sont les autres broches. Elle se pose sur l'établi à côté de la plaque d'essai. Garde le 5 V loin de ses broches.

Tu la programmes en MicroPython : commence par `from microbit import *`, puis `display.show(Image.HEART)`, `button_a.is_pressed()` ou `accelerometer.get_x()`.
