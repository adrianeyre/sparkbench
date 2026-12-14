## title

Détecte la lumière IR avec un phototransistor

## summary

Un phototransistor IR laisse passer du courant quand de la lumière infrarouge le frappe. Utilises-en un pour allumer une LED quand l’IR s’éteint.

## complete

Ton détecteur IR fonctionne. La lumière infrarouge sur le phototransistor laisse passer du courant de sa patte C à sa patte E, donc C reste bas. Coupe l’infrarouge et il cesse de conduire. C monte, et le transistor NPN allume la LED.

## step:add-photo

Ajoute un **phototransistor IR**. Sa patte C va dans la colonne où se rejoignent les deux résistances de 10 kΩ. Sa patte E va près du fil noir. Appuie sur **Lancer**. La lumière IR est forte, donc la LED reste éteinte.

## step:cut-the-ir

Sélectionne le phototransistor et baisse la **Lumière IR** à 0,01 mW/cm². La LED s’allume.

## tip:cut-the-ir

Sélectionne le phototransistor, puis fais glisser la **Lumière IR** vers le bas pendant que le Circuit tourne.

## hint:needs-photo

Fais glisser un **phototransistor IR** du tiroir **Composants**.

## hint:short-circuit

Les côtés + et − sont reliés directement. Retire le Fil qui les relie.

## hint:photo-not-in-loop

Aucun courant ne traverse le phototransistor. Sa patte C doit partager une colonne avec les deux résistances de 10 kΩ, et sa patte E avec le fil noir.

## hint:e-not-to-minus

La patte E du phototransistor doit partager une colonne avec le fil noir.

## hint:led-dark

La LED est allumée, mais la lumière IR est forte. Vérifie les pattes du phototransistor.

## hint:led-lit-early

La LED est allumée, mais la lumière IR est forte. Vérifie les pattes du phototransistor.

## hint:led-lit

Le courant de la LED n’est pas encore correct.

## hint:ir-still-bright

La LED est toujours éteinte. Sélectionne le phototransistor et baisse la **Lumière IR** à 0,01 mW/cm².

## deeper:invisible-light

Tes yeux ne peuvent pas voir la lumière infrarouge, mais un phototransistor le peut. La lumière sur sa région de base crée un courant, qui est amplifié comme le courant entrant dans la base d’un transistor. On l’utilise dans les télécommandes, les capteurs de ligne et les alarmes à faisceau coupé.
