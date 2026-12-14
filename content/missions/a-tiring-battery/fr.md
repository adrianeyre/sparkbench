## title

Une pile qui fatigue

## summary

Un bloc de piles allume une LED. Regarde ce qui arrive à la lueur quand la pile s’épuise.

## complete

La LED s’est affaiblie quand la tension a baissé. Les piles et batteries démarrent à leur pleine tension et s’affaissent doucement à l’usage. Toute batterie se comporte ainsi : AA, AAA, 18650, LiPo ou plomb-acide. Le bloc est la paire rouge + et − qui alimente la carte.

## step:add-lamp

Un bloc de quatre piles **AA** alimente la carte. Ajoute une **résistance** et une **LED rouge**, l’une après l’autre, du rail + au rail −. Règle la résistance sur 470 Ω. Mets la patte longue de la LED du côté de la résistance. Appuie sur **Lancer**.

## step:run-down

Maintenant, laisse la pile s’épuiser. Sélectionne la pile et règle sa **Tension** sur 4,5 V, comme si elle était presque à plat. Appuie sur **Lancer**. La LED est plus faible. N’importe quelle batterie peut s’épuiser ainsi, qu’il s’agisse d’une **AA**, d’une **LiPo** ou d’une batterie **au plomb**.

## tip:run-down

Sélectionne la pile, règle la **Tension** sur 4,5 V et appuie sur **Lancer**.

## hint:needs-resistor

Fais glisser une **résistance** du tiroir **Composants** sur la carte.

## hint:needs-led

Fais glisser une **LED** du tiroir **Composants** sur la carte.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le fil qui les relie.

## hint:battery-voltage

La pile devrait donner environ 6 V. Sélectionne-la et vérifie que sa **Tension** est revenue à sa valeur de départ.

## hint:led-current

Le courant de la LED n’est pas bon. La résistance est-elle réglée sur 470 Ω ?

## hint:led-dark

La LED est éteinte. Est-elle dans le bon sens, avec la résistance en série ?

## hint:led-too-bright

Trop de courant traverse la LED. La résistance est-elle réglée sur 470 Ω ?

## hint:battery-sag

Sélectionne la pile et règle sa **Tension** sur 4,5 V.

## hint:battery-full

La pile est encore pleine. Baisse sa **Tension** à 4,5 V.

## hint:led-dimmer

Le courant de la LED n’est pas bon. La résistance est-elle toujours à 470 Ω ?

## hint:led-still-bright

La LED est encore vive. Baisse la **Tension** de la pile à 4,5 V.

## deeper:voltage-and-size

Les piles s’additionnent quand tu les mets en rang. Chaque AA donne 1,5 V, donc quatre donnent 6 V et huit donnent 12 V. Une pile plus grosse, comme une D, reste à 1,5 V. Elle dure simplement plus longtemps, car elle contient plus d’énergie.

## deeper:ohms-law

La résistance reçoit la tension de la pile moins les 2 V de la LED. Sur 6 V, cela fait 4 V, donc 4 ÷ 470 donne environ 8,5 mA. Sur 4,5 V, c’est 2,5 ÷ 470, environ 5 mA.
