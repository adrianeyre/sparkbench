## title

Interrupteur Darlington NPN

## summary

Un transistor Darlington réunit deux transistors dans un seul boîtier. Utilises-en un pour allumer une LED avec un bouton.

## complete

Ton interrupteur Darlington fonctionne. Deux transistors dans un boîtier donnent un gain énorme, donc un petit courant de base allume la LED. Un MPSA13, un TIP122 ou le Darlington NPN simple feraient tous ce travail. Un Darlington a besoin d’environ 1,4 V sur sa base, et il ne devient jamais totalement passant.

## step:add-darlington

Ajoute un **transistor Darlington NPN**. Un **MPSA13** est un bon début. Un **TIP122** ou le **Darlington NPN** simple conviennent aussi. Son émetteur (E) va au fil noir. Sa base (B) va près de la résistance de 10 kΩ. Son collecteur (C) va près de la patte courte de la LED.

## step:add-button

Ajoute un **bouton-poussoir** du fil rouge à la résistance de 10 kΩ. Appuie sur **Lancer** et maintiens-le avec **Maintenir appuyé**. La LED s’allume.

## hint:needs-darlington

Fais glisser un transistor Darlington NPN du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:emitter-not-to-minus

L’émetteur (E) doit partager une colonne avec le fil noir, pour être relié à −.

## hint:base-not-to-resistor

La base (B, la patte du milieu) doit partager une colonne avec la résistance de 10 kΩ.

## hint:collector-not-to-led

Le collecteur (C) doit partager une colonne avec la patte courte de la LED.

## hint:needs-button

Fais glisser un bouton-poussoir du tiroir **Composants**.

## hint:led-current

Le courant de la LED n’est pas encore bon.

## hint:led-off

La LED est éteinte. Maintiens le bouton avec **Maintenir appuyé**. Vérifie que le bouton relie le fil rouge à la résistance de 10 kΩ.

## deeper:gain

Un Darlington a un gain de plusieurs milliers, donc il peut commander une grosse charge avec un courant minuscule. Le prix à payer est la tension: deux chutes base–émetteur, environ 1,4 V. Le TIP122 a aussi de petites résistances à l’intérieur, donc il a besoin de plus de courant de base qu’un MPSA13. C’est pourquoi cette Mission utilise 10 kΩ et non 1 MΩ. Le TIP122 peut porter 5 A.
