## title

Pannes d’alimentation

## summary

Des régulateurs et des alimentations qui donnent la mauvaise tension ou aucune. Trouve l’erreur.

## question:no-input

La LED du régulateur reste éteinte. Quel fil est faux ?

## hint:no-input

La patte IN du régulateur est-elle reliée au rail + ?

## explain:no-input

Le fil vers la patte IN du régulateur ne mène nulle part. Aucune tension n’arrive au régulateur, donc rien n’en sort.

## question:no-output

La LED reste éteinte, mais l’alimentation est bonne. Quelle pièce est fausse ?

## hint:no-output

Un régulateur a besoin que ses trois pattes soient câblées. Quelle patte est seule ?

## explain:no-output

La patte OUT est dans une rangée à part, donc rien ne la relie à la LED. Le régulateur fonctionne, mais sa tension n’atteint jamais la charge.

## question:output-short

La LED reste éteinte et le régulateur chauffe. Qu’est-ce qui ne va pas ?

## hint:output-short

Quelque chose relie-t-il la sortie du régulateur directement au rail − ?

## explain:output-short

Ce fil relie la sortie directement au rail −. Le régulateur est en court-circuit, et il chauffe en essayant de pousser du courant à travers.

## question:cap-backwards

Le gros condensateur sur l’entrée du régulateur gonfle et lâche. Qu’est-ce qui ne va pas ?

## hint:cap-backwards

Un condensateur électrolytique a une longue patte +. Dans quel sens est-il tourné ?

## explain:cap-backwards

Le condensateur est à l’envers. Un électrolytique ne supporte qu’environ 1 V en inverse, donc il est abîmé.

## question:supply-too-low

Ce 7805 devrait donner 5 V, mais sa sortie est plus basse et la LED est faible. Quelle pièce est fausse ?

## hint:supply-too-low

Un 7805 a besoin d’au moins 7 V à son entrée. Que reçoit-il ?

## explain:supply-too-low

L’alimentation d’établi est réglée sur 3 V. Un 7805 a besoin d’environ 2 V de plus que sa sortie, donc il ne peut pas atteindre 5 V avec ça. Monte l’alimentation à 9 V ou plus.

## question:led-too-much

La LED sur la pile clignote et meurt. Quelle pièce est fausse ?

## hint:led-too-much

Vérifie la valeur de la résistance.

## explain:led-too-much

La résistance n’est que de 1 Ω. Un bloc de piles de 6 V pousse alors beaucoup trop de courant dans la LED, et elle grille. Environ 330 Ω est correct.
