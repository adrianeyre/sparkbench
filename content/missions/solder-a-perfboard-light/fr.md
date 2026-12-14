## title

Souder une lumière sur une plaque à trous

## summary

Une plaque à trous n'a aucune liaison cachée. Soude-y une résistance et une LED, relie leurs pastilles et allume la LED.

## complete

Ta LED brille. Sur une plaque à trous, rien n'est relié tant que tu ne le relies pas. Les soudures fixent chaque patte à sa pastille. Les ponts de soudure relient une pastille à la suivante. Le courant est parti de la pile, a traversé la résistance et la LED, puis est revenu.

## step:solder-resistor

Une **plaque à trous** est une plaque de pastilles de cuivre. Contrairement à une plaque d'essai, aucune pastille n'est reliée à l'intérieur. Le fil rouge de la pile finit sur la pastille **b1**. La résistance se tient sur les pastilles **a1** et **a5**.

Sélectionne la résistance et appuie sur **Souder** pour fixer les deux pattes. Choisis ensuite l'outil **Pont de soudure** et clique sur la pastille **b1**, puis sur la pastille **a1**. Cela relie le fil rouge à la résistance. Appuie de nouveau sur **Pont de soudure** pour arrêter.

## tip:solder-resistor

Sélectionne la résistance, appuie sur **Souder**, puis utilise l'outil **Pont de soudure** pour relier la pastille b1 à la pastille a1.

## step:join-led

La LED se tient sur les pastilles **a6** et **a7**. Sa patte longue (l'anode) est sur **a6**. Sélectionne la LED et appuie sur **Souder**. Utilise ensuite l'outil **Pont de soudure** pour relier la pastille **a5** à la pastille **a6**. La résistance alimente maintenant la LED.

## tip:join-led

Sélectionne la LED, appuie sur **Souder**, puis utilise l'outil **Pont de soudure** pour relier la pastille a5 à la pastille a6.

## step:close-loop

Il reste un fil : le fil noir de la pile finit sur la pastille **b7**. Utilise l'outil **Pont de soudure** pour relier la pastille **a7** à la pastille **b7**. Cela ferme la boucle.

## tip:close-loop

Utilise l'outil **Pont de soudure** pour relier la pastille a7 à la pastille b7.

## step:run-it

Appuie sur **Lancer**. La LED devrait briller. Une LED est à l'aise avec un courant entre 5 et 20 mA.

## tip:run-it

Appuie sur **Lancer**. Si elle ne brille pas, vérifie que chaque patte est soudée.

## hint:resistor-not-joined

Le fil rouge doit atteindre la résistance. Soude les deux pattes de la résistance, puis fais un pont de la pastille b1 à la pastille a1.

## hint:led-not-joined

La résistance et la LED doivent être reliées. Soude les pattes de la LED, puis fais un pont de la pastille a5 à la pastille a6.

## hint:loop-not-closed

La boucle n'est pas encore fermée. Fais un pont de la pastille a7 à la pastille b7, et vérifie que la patte courte de la LED est soudée.

## hint:led-current

Le courant dans la LED n'est pas encore dans la plage sûre.

## hint:led-dark

Presque aucun courant ne passe. Appuie sur **Lancer**, et vérifie que chaque patte est soudée.

## hint:too-bright

Trop de courant passe. Sélectionne la résistance et choisis une valeur plus grande, comme 470 Ω.

## deeper:why-solder

Sur une plaque d'essai, des clips à ressort tiennent chaque patte et relient les trous en bande. C'est rapide, mais pas durable. Sur une plaque à trous, la soudure fondue est à la fois la colle et le fil. Une soudure tient une patte à sa pastille pour toujours, et un pont porte le courant d'une pastille à la suivante.

La soudure est un mélange de métaux qui fond à basse température. Elle coule sur le cuivre et durcit. Une bonne soudure est brillante. Une soudure terne et grumeleuse peut ne pas conduire le courant, ce qu'on appelle une soudure sèche.
