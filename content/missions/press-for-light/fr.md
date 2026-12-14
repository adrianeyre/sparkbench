## title

Appuyer pour la lumière

## summary

Relie une minuterie à une lampe: un appui la garde allumée un moment.

## complete

Un appui a allumé la lampe, et la minuterie l’a éteinte toute seule quand son temps s’est écoulé. C’est une lumière d’escalier. Ne travaille jamais sur le vrai secteur: ceci est une simulation.

## step:wire-the-timer

Ajoute une **minuterie**. Relie le L de l’alimentation à son **L**, et son **Lout** au L de la lampe.

## step:press-it

Appuie sur **Lancer**, puis appuie sur la minuterie. La lampe s’allume, même après que tu as relâché.

## step:wait-for-it

Attends. La minuterie est réglée sur 2 secondes, donc la lampe s’éteint toute seule.

## tip:wire-the-timer

La minuterie se place dans le fil de phase, comme un interrupteur mural.

## tip:press-it

Appuie d’abord sur Lancer. Puis sélectionne la minuterie et appuie dessus.

## tip:wait-for-it

Laisse le circuit tourner encore quelques secondes.

## hint:timer-live

Relie le L de l’alimentation au L de la minuterie.

## hint:timer-lamp

Relie le Lout de la minuterie au L de la lampe.

## hint:lamp-dark

La lampe n’est pas allumée. Appuie sur Lancer, puis appuie sur la minuterie.

## hint:lamp-still-lit

La lampe est toujours allumée. Laisse tourner jusqu’à la fin du temps.

## deeper:timer-power

La minuterie contient un minuscule circuit, qui doit prendre un peu de courant même quand la lampe est éteinte. Elle le fait à travers la lampe, donc elle ne marche qu’avec une lampe reliée au neutre.
