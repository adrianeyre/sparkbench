## title

Choisis un sextuple tampon

## summary

Un sextuple tampon transforme la tension d'un capteur de lumière en un haut ou un bas bien nets.

## complete

Le tampon a transformé une tension molle venant du capteur de lumière en un haut ou un bas fermes. En plein jour, la LED est allumée. Le CD4050 et le 74HC4050 copient tous deux l'entrée vers la sortie, six fois de suite.

## step:add-chip

Un capteur de lumière (**LDR**) et une résistance de 10 kΩ créent une tension qui change avec la lumière. Ajoute une puce **sextuple tampon** en travers de l'espace au milieu, près du capteur. L'un ou l'autre convient : un CD4050 ou un 74HC4050.

## step:add-led

Ajoute une **résistance** de 330 Ω et une **LED** jaune de la sortie de la puce vers le côté −. Appuie sur **Lancer**. Il fait clair, donc la LED s'allume.

## hint:needs-gate

Fais glisser la puce sextuple tampon du tiroir **Composants** vers l'espace du milieu.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:needs-led

Fais glisser une LED du tiroir **Composants**.

## hint:led-off-when-it-should-be-on

La LED est éteinte. Vérifie que la puce est alimentée et que la LED est dans le bon sens.

## deeper:buffer

Un tampon n'inverse pas son entrée, contrairement à une porte NON. Il la copie, mais avec une sortie forte et nette. Sélectionne la LDR et baisse son **Niveau de lumière** : dès que la tension passe sous le seuil de commutation du tampon, la LED s'éteint d'un coup.
