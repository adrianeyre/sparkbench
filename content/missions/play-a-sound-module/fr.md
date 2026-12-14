## title

Fais jouer un module sonore

## summary

Un module sonore joue tout seul quand il est alimenté. Une boîte à musique, une sirène ou une sonnette n’a besoin que d’une alimentation et d’un interrupteur.

## complete

Le module joue tant que l’interrupteur est allumé. Ces modules ont la mélodie ou le son intégré. VCC les alimente, GND ferme la boucle, et l’interrupteur les allume et les éteint. Remplace-le par une sirène, un carillon d’horloge ou une sonnerie de téléphone, et le Circuit reste le même.

## step:add-module

Ajoute un **module sonore**. Un **module boîte à musique** est un bon début. Un **module de note**, un **module sirène**, une **sonnerie électrique**, une **sonnerie de téléphone** ou un **module carillon d’horloge** conviennent aussi. Sa patte GND va près du fil noir. Laisse sa patte VCC dans une colonne à part pour l’instant.

## step:add-switch

Ajoute un **interrupteur à bascule** du fil rouge à la patte VCC du module. Appuie sur **Lancer**. Sélectionne l’interrupteur et mets-le sur **marche**. Le module se met à jouer.

## hint:needs-module

Fais glisser un **module sonore**, comme un module boîte à musique, du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:module-ground

La patte GND du module doit partager une colonne avec le fil noir.

## hint:needs-switch

Fais glisser un **interrupteur à bascule** du tiroir **Composants**.

## hint:switch-not-in-chain

L’interrupteur va entre le fil rouge et la patte VCC du module. Une patte de l’interrupteur partage une colonne avec chacun.

## hint:module-current

Le module ne reçoit pas encore le bon courant.

## hint:module-silent

Aucun courant ne circule. Sélectionne l’interrupteur et mets-le sur **marche**.

## deeper:inside-the-module

Chaque module est une minuscule carte avec sa propre puce. Il joue le même son tant qu’il est alimenté. À l’intérieur, une charge semblable à une résistance tire un courant constant. À 5 V, un module avec une charge de 250 Ω prend environ

$$ I = 5 V / 250 Ω = 20 mA $$

Un interrupteur et une petite pile, c’est donc tout ce qu’il lui faut.
