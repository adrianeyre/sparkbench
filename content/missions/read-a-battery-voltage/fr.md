## title

Lire la tension d’une pile

## summary

Un module capteur de tension réduit la tension d’une pile pour qu’une carte 5 V puisse la lire. Ajoute un avertissement de pile faible.

## complete

Ta surveillance de pile fonctionne. Dans le module, deux résistances divisent la tension de la pile par cinq, donc 9 V deviennent 1,8 V sur la broche S, que la carte peut lire sur A0. Le programme multiplie par cinq pour afficher la vraie tension, et allume la LED quand elle passe sous 7,5 V.

## step:add-led

Le **module capteur de tension** est déjà sur l’Établi, relié à la pile et à la broche **A0** de la carte. Ajoute une **LED** rouge et une résistance de 220 Ω pour l’avertissement. La résistance va de la broche **D13** de la carte à la patte longue de la LED. La patte courte va près du fil noir. Appuie sur **Lancer**. La pile est neuve, donc la LED reste éteinte.

## step:flatten-the-battery

Sélectionne la pile et baisse sa **Tension** à 6 V, comme si elle s’épuisait. La carte affiche la nouvelle tension et la LED s’allume.

## tip:flatten-the-battery

Sélectionne la pile, puis baisse son réglage **Tension** pendant que le circuit tourne.

## hint:needs-led

Fais glisser une **LED** depuis le tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:s-not-on-a0

Le Fil S du module doit atteindre la broche **A0** de la carte. Il est déjà branché : ne le déplace pas.

## hint:led-not-on-d13

La résistance et la LED doivent former une chaîne de la broche **D13** de la carte au fil noir. La patte longue de la LED regarde vers la résistance.

## hint:led-dark

La LED est allumée, mais la pile est neuve. Vérifie les pattes de la LED.

## hint:led-lit-early

La LED est allumée, mais la pile est neuve. Vérifie les pattes de la LED.

## hint:no-reading

La carte n’a affiché aucune tension. Appuie sur **Lancer** et attends un instant.

## hint:led-lit

Le courant de la LED n’est pas encore bon.

## hint:battery-still-good

La LED est éteinte. Sélectionne la pile et baisse sa **Tension** sous 7,5 V.

## deeper:divide-by-five

Les deux résistances du module sont de 30 kΩ et 7,5 kΩ. La petite prend un cinquième de la tension. Jusqu’à 25 V donnent jusqu’à 5 V sur S, donc le module lit jusqu’à 25 V sur une carte 5 V. Ne relie jamais le + d’une pile directement à une broche d’une carte.
