<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **écran LCD graphique** affiche 128 sur 64 pixels sombres sur un panneau lumineux rétroéclairé. Son contrôleur ST7920 peut communiquer sur huit fils de données parallèles, ou en série sur seulement trois.

Pour le mode série, relie **PSB** à 0 V. Alors **RS** devient la sélection de puce (à l'état haut pour écouter), **R/W** transporte les données, et **E** est l'horloge. Si PSB est laissé en l'air, la résistance de rappel de la carte garde l'écran en mode parallèle et il ignore les fils série.

Alimente-le en 5 V sur VDD et VSS, et allume le rétroéclairage avec BLA (+) et BLK (−). La bibliothèque U8g2 dessine dans une image en mémoire, puis l'envoie d'un coup.

Il sert aux menus, aux graphiques et aux gros textes faciles à lire.
