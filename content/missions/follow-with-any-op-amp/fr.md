## title

Suivre avec n'importe quel ampli-op

## summary

Beaucoup d'ampli-op simples font le même travail. Utilise-en un pour copier la tension d'un bouton et allumer une LED.

## complete

Ton suiveur fonctionne. L'ampli-op copie la tension du bouton sur sa sortie, et la LED prend son courant de l'ampli-op, pas du bouton. Un 741, un TL071, un OP07 ou un CA3140 feraient tous ce travail.

## step:add-op-amp

Ajoute un **ampli-op** simple. Le **741** classique est un bon début. Un **TL071**, **OP07** ou **CA3140** fait aussi l'affaire. Son entrée + va près de la patte du milieu du bouton. Ajoute ensuite un **Fil** de sa sortie à son entrée −. C'est la **contre-réaction**. Appuie sur **Lancer**. La sortie copie le bouton : environ 4,5 V.

## step:add-led

Ajoute une **LED** de la résistance de 330 Ω au fil noir. Sa patte longue fait face à la résistance. Sélectionne le bouton et règle la **Position du bouton** sur 0,7. Appuie sur **Lancer**. La sortie copie toujours le bouton, et la LED s'allume.

## hint:needs-op-amp

Fais glisser un ampli-op simple du tiroir **Composants**. Un 741 est un bon choix.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:no-power

La broche d'alimentation + de l'ampli-op doit partager une colonne avec le fil rouge. Sa broche d'alimentation − va au fil noir.

## hint:input-not-on-knob

L'entrée + de l'ampli-op doit partager une colonne avec la patte du milieu du bouton, le curseur.

## hint:no-feedback

Relie la sortie de l'ampli-op à son entrée − avec un Fil.

## hint:output-wrong

La sortie ne copie pas le bouton. Vérifie le Fil de contre-réaction, et que la **Position du bouton** est au milieu.

## hint:led-not-on-output

La résistance et la LED doivent former une chaîne de la sortie de l'ampli-op au fil noir. La patte longue de la LED fait face à la résistance.

## hint:output-sags

La sortie n'est pas d'environ 6,3 V. Règle la **Position du bouton** sur 0,7, et vérifie que la LED n'est pas reliée directement au bouton.

## hint:led-current

La LED ne fait pas encore ce qu'elle doit.

## hint:led-dim

La LED est faible. Tourne le bouton jusqu'à 0,7 et appuie sur **Lancer**.

## deeper:single-chips

Ces puces ont toutes un ampli-op à l'intérieur et les mêmes pattes. Elles diffèrent à l'intérieur. Le 741 est le vieux classique. Le TL071 et le CA3140 ont une résistance d'entrée très élevée, donc ils chargent à peine le bouton. L'OP07 est fait pour de minuscules erreurs, il reste donc précis. Pour une LED et un bouton, n'importe lequel convient.
