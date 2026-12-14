## title

Envoyer des signaux

## summary

Une carte envoie un message en éclairs de lumière infrarouge, et une autre le lit.

## overview

Une télécommande n’a pas de fil jusqu’au téléviseur. Elle envoie son message sous forme d’éclairs de **lumière infrarouge**. Tu ne peux pas la voir, mais le téléviseur, si.

Les éclairs ne sont pas au hasard. Ils forment un motif de pauses courtes et longues. C’est un code. L’émetteur fabrique le code, et le récepteur le relit. Les deux doivent s’accorder sur le code. Les télécommandes en utilisent souvent un appelé **NEC**.

Le récepteur est une petite pièce qui réunit un capteur et une puce. Il ignore la lumière constante et écoute le motif. Il envoie le résultat propre à une broche d’une carte.

## components

- **Pile** : 9 V, pour les deux cartes.
- **Carte émettrice** : un microcontrôleur avec un Programme. Il envoie les touches 1, 2 et 3, une par seconde.
- **Résistance** : 220 Ω, pour protéger la LED infrarouge.
- **LED infrarouge** : envoie les éclairs.
- **Récepteur IR** : lit les éclairs.
- **Carte réceptrice** : un second microcontrôleur. Son Programme lit chaque message et fait basculer la LED.
- **LED et résistance** : jaune, avec 330 Ω.

## circuit

Appuie sur **Lancer** et ouvre le **Moniteur série** de la carte réceptrice. Une fois par seconde, il affiche une nouvelle touche : 12, 24 et 94.

Chaque fois, la LED jaune bascule. Aucun Fil ne relie les signaux des deux cartes. Le message traverse le vide sous forme de lumière.

Sélectionne chaque carte pour lire son Programme. Mets la LED infrarouge à l’envers et rien ne passe.

## maths

La LED infrarouge a environ 1,2 V à ses bornes. La résistance prend le reste de la broche 5 V :

$$ I = (5 − 1.2) / 220 ≈ 17 mA $$

Le code est envoyé à environ 38 000 éclairs par seconde. C’est la **porteuse**. Le récepteur n’écoute que cette cadence. Ainsi, une lampe ou le soleil ne le trompent pas.

Un message NEC compte 32 bits. Chaque bit dure environ 1,1 à 2,2 ms. Un message dure donc environ {{ 32 * 0.00169 : s }}.

## deeper:other-ways

La lumière n’est qu’une façon d’envoyer un signal. Deux cartes peuvent aussi se parler par des fils. C’est la liaison **série**, avec un fil pour chaque sens. La radio le fait sans fil et sans ligne de vue. Tous font le même travail. Un émetteur transforme un message en motif, et un récepteur retransforme le motif en message.
