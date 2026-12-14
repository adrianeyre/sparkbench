## title

Un groupe électrogène pour la maison

## summary

Pendant une longue coupure, un groupe électrogène peut alimenter la maison. Un inverseur de source garde tout cela sûr.

## overview

Un **groupe électrogène** a un moteur qui fait tourner une bobine dans un aimant, et produit du courant secteur.

Il ne faut jamais simplement brancher un groupe électrogène sur l'installation de la maison. Si le secteur revenait, les deux se battraient. Pire, le groupe pourrait mettre sous tension les câbles du réseau dans la rue, où des personnes travaillent peut-être pour les réparer.

Alors la maison a un **inverseur de source**. Dans une position, il relie la maison au secteur. Dans l'autre, au groupe électrogène. Il ne peut jamais relier les deux.

## components

- **Secteur** : coupé. Il y a une coupure de courant.
- **Groupe électrogène** : en marche.
- **Inverseur de source** : en position **Secteur**.
- **Lampe** : l'éclairage de la maison.

## circuit

Appuie sur **Lancer**. Le secteur est coupé, donc la maison est dans le noir.

Sélectionne l'inverseur et mets sa **Position** sur **Groupe**. La lampe s'allume grâce au groupe électrogène.

Quand le secteur revient, remets l'inverseur sur **Secteur**. La position du milieu, **Arrêt**, ne relie la maison à aucun des deux.

## maths

La lampe consomme {{ lamp.wattage : W }}. Un groupe électrogène doit donner au moins la puissance totale de tout ce que la maison fait marcher en même temps :

$$ P_total = P_lamp + P_fridge + P_kettle $$

Un petit groupe de 2 kW peut faire marcher l'éclairage et un frigo, mais pas une douche électrique.

## deeper:break-before-make

Un inverseur de source « coupe avant de fermer » : il ouvre un côté avant de fermer l'autre, donc le secteur et le groupe ne sont jamais reliés, même un instant. Il commute la phase et le neutre. Un inverseur automatique fait le même travail tout seul : il démarre le groupe quand le secteur tombe et rebascule quand il revient.
