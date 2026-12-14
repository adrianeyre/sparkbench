## title

Écrans qui restent sombres

## summary

Chaque module est câblé en série avec une LED d'alimentation verte. Une erreur arrête le courant, et la LED reste éteinte. Trouve l'erreur dans chaque Circuit.

## question:ring-16-no-ground

La LED d'alimentation est éteinte, et l'anneau de 16 LED aussi. Quelle pièce s'est détachée ?

## hint:ring-16-no-ground

Vérifie chacune des broches d'alimentation de l'anneau.

## explain:ring-16-no-ground

La broche GND de l'anneau est dans une rangée à part. Le courant n'a aucun chemin de retour vers l'alimentation, donc rien ne s'allume.

## question:lcd2004-no-power

La LED d'alimentation est éteinte, et le LCD 20×4 n'affiche rien. Qu'est-ce qui ne va pas ?

## hint:lcd2004-no-power

La broche VCC du LCD est-elle reliée à quelque chose ?

## explain:lcd2004-no-power

La broche VCC est dans une rangée à part. Sans alimentation, le module et le rétroéclairage restent éteints, et la LED n'a nulle part où envoyer son courant.

## question:nokia-no-return

La LED de rétroéclairage de l'écran Nokia reste éteinte. Qu'est-ce qui ne va pas ?

## hint:nokia-no-return

Suis le courant de la broche du rétroéclairage jusqu'à l'alimentation.

## explain:nokia-no-return

La broche GND est dans une rangée à part. Le courant du rétroéclairage n'a aucun chemin de retour vers l'alimentation, donc la LED reste éteinte.

## question:sh1106-no-return

La LED d'alimentation est éteinte, et l'OLED de 1,3" aussi. Quelle pièce s'est détachée ?

## hint:sh1106-no-return

Vérifie chacune des broches d'alimentation de l'OLED.

## explain:sh1106-no-return

La broche GND est dans une rangée à part. Le courant n'a aucun chemin de retour vers l'alimentation, donc rien ne s'allume.

## question:tm1637-wrong-rail

La LED d'alimentation est éteinte, et l'afficheur de chronomètre aussi. Quel fil est faux ?

## hint:tm1637-wrong-rail

Vérifie à quel rail chaque fil d'alimentation est relié.

## explain:tm1637-wrong-rail

Le fil GND est sur le rail + au lieu de −. Les deux bouts du chemin de la LED sont alors à la même tension, donc aucun courant ne circule.

## question:strip-unplugged

La LED d'alimentation est éteinte, et la bande de LED ne s'allume jamais. Qu'est-ce qui ne va pas ?

## hint:strip-unplugged

La bande a-t-elle ses deux fils d'alimentation ?

## explain:strip-unplugged

Le fil GND de la bande n'est pas bien branché. Sans chemin de retour vers l'alimentation, aucun courant ne circule.
