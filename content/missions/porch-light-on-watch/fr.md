## title

Une lumière de porche qui veille

## summary

Câble un détecteur de mouvement à une lampe pour qu’elle s’allume quand quelqu’un bouge.

## complete

Le détecteur de mouvement a allumé la lampe tant qu’il voyait du mouvement, puis l’a gardée allumée pendant sa durée de maintien et l’a laissée s’éteindre. Ne travaille jamais sur le vrai secteur : ceci est une simulation.

## step:wire-the-pir

Ajoute un **Détecteur de mouvement**. Relie le L de l’alimentation à son **L**, et son **Lout** au L de la lampe.

## step:someone-moves

Appuie sur **Lancer**. Sélectionne le détecteur de mouvement et active son **Mouvement**. La lampe s’allume.

## step:they-leave

Désactive le mouvement. La lampe reste allumée pendant la durée de maintien de 2 secondes, puis s’éteint.

## tip:wire-the-pir

Le détecteur de mouvement se place sur le fil de phase, comme un interrupteur mural.

## tip:someone-moves

Appuie d’abord sur Lancer. Puis active le mouvement du détecteur de mouvement.

## tip:they-leave

Désactive le mouvement et laisse le circuit fonctionner quelques secondes.

## hint:pir-live

Relie le L de l’alimentation au L du détecteur de mouvement.

## hint:pir-lamp

Relie le Lout du détecteur de mouvement au L de la lampe.

## hint:lamp-dark

La lampe n’est pas allumée. Le circuit fonctionne-t-il, et le mouvement est-il activé ?

## hint:lamp-still-lit

La lampe est encore allumée. Désactive le mouvement et continue à exécuter.

## deeper:hold-time

Un capteur PIR voit les variations de chaleur quand quelqu’un bouge. Une personne immobile peut disparaître de sa vue, donc l’interrupteur garde la lumière allumée un moment après le dernier mouvement. Les vrais te laissent régler cette durée.
