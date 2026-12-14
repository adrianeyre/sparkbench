<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **sonde pH et sa carte** mesurent à quel point l'eau est acide ou basique. La sonde est une électrode en verre sur un câble qui va à une prise BNC ; la carte transforme sa minuscule tension en une tension qu'une carte peut lire sur PO : environ 2,5 V à pH 7 (neutre), 0,18 V de plus pour chaque unité de pH plus acide et 0,18 V de moins pour chaque unité plus basique, avec une alimentation de 5 V.

Ses six broches de connecteur sont TO, DO, PO, G, G et V+. Relie V+ à 5 V, un G à la masse et PO à une broche analogique ; calcule le pH ainsi : 7 + (2,5 − volts) ÷ 0,18. TO donne une tension venant d'une thermistance, qui monte quand l'eau se réchauffe, et DO passe à l'état haut quand le pH atteint la limite que tu règles avec le potentiomètre d'ajustement de la carte (le réglage **Limite de pH**).

Règle le **pH** de l'eau (0–14) et la **Température** pendant une exécution. Les vraies sondes doivent être étalonnées dans des solutions tampons ; ici, la courbe est exacte.
