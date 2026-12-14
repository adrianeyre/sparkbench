<!-- Mission 115. Words only: the circuit and checks are in avoid-the-wall.json. -->

## title

Éviter les obstacles

## summary

Relie le capteur à ultrasons du robot à la carte, pour que son programme puisse l’arrêter avant qu’il touche un mur.

## complete

Ton robot s’est arrêté avant le mur sans le toucher. Le programme envoie un signal au capteur environ cinquante fois par seconde. Quand l’écho dit que quelque chose est à moins de 20 cm, le robot s’arrête et se détourne.

## step:add-echo-resistor

Le Fil **Écho** du capteur doit arriver à la broche 11 de la carte en passant par une **résistance**. La résistance protège la broche si quelque chose se passe mal. Place la résistance là où l’indice transparent la montre.

## step:stop-in-time

Ouvre l’**Arène** et appuie sur **Lancer**. Le robot roule vers le mur. Il doit s’arrêter sur la zone de but, à environ 20 cm du mur, sans jamais le toucher. Ensuite, il se détourne.

## tip:stop-in-time

Choisis **Arène** au-dessus de l’Établi, puis appuie sur **Lancer**. Si tu lances sur l’Établi, le robot reste surélevé et ne peut pas rouler. Si ça arrive, appuie sur **Réinitialiser** et relance dans l’Arène.

## hint:needs-resistor

Ajoute une résistance depuis le tiroir à composants.

## hint:echo-not-joined

La résistance doit relier le Fil Écho du capteur à la broche 11 de la carte. Place-la là où l’indice transparent la montre.

## hint:missed-stop-zone

Le robot ne s’est pas arrêté sur la zone de but. Vérifie que tu as lancé dans l’Arène.

## hint:hit-the-wall

Le robot a touché le mur. Sans écho, le programme ne peut pas savoir à quelle distance est le mur. Vérifie que la résistance relie le Fil Écho à la broche 11.

## deeper:speed-of-sound

Le son va à environ 343 mètres par seconde, soit 0.0343 cm par microseconde. Le signal va jusqu’au mur et revient, donc la distance est le temps de l’écho × 0.0343 ÷ 2. C’est pareil que le temps de l’écho ÷ 58, comme le calcule le programme.
