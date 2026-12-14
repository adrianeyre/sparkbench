## title

Une barre qui suit un bouton

## summary

Une bande de 8 LED adressables forme un bargraphe. Plus tu tournes le bouton, plus il y a de LED allumées.

## complete

La barre suit le bouton. La bande est une longue chaîne de LED sur un seul fil de données. Les bandes plus longues fonctionnent de la même façon, mais elles ont besoin de beaucoup plus de courant de l’alimentation.

## step:add-strip

Une alimentation USB envoie 5 V au rail rouge, et un bouton est déjà relié à **A0**. La carte a un Programme en **C** qui allume une barre. Sélectionne la carte pour le lire.

Ajoute la **bande de LED RVB**, avec une **résistance de 330 Ω** de **D6** à son **DIN**. Ajoute un **condensateur de 1000 µF** entre les rails. Relie **VCC** de la bande à **+** et **GND** à **−**.

## step:turn-it

Appuie sur **Lancer**. Avec le bouton au milieu, environ la moitié des LED s’allument en une barre verte. Tourne le bouton vers le haut et vers le bas : la barre grandit et rétrécit.

## tip:turn-it

Appuie sur **Lancer**, puis tourne le bouton.

## hint:needs-strip

Fais glisser une **bande de LED RVB** du tiroir **Composants**.

## hint:strip-not-powered

La bande a besoin de **VCC** sur le rail rouge **+** et de **GND** sur le rail bleu **−**.

## hint:needs-capacitor

Ajoute un **condensateur de 1000 µF** entre les rails : **+** à **+**, **−** à **−**.

## hint:strip-dark

Trop peu de LED sont allumées. Vérifie que la broche du milieu du bouton va à **A0**. Vérifie que la **résistance de 330 Ω** va de **D6** à **DIN**, et non à **DOUT**.

## deeper:current

Chaque LED peut prendre environ 60 mA en blanc plein. Huit LED pourraient prendre presque un demi-ampère, et une bande de 60 LED pourrait prendre 3,6 A. Le Programme règle une faible luminosité, et les longues bandes ont besoin de leur propre alimentation, pas de la carte.
