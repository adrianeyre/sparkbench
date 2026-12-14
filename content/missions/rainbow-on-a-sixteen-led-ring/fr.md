## title

Un arc-en-ciel sur un anneau de 16 LED

## summary

Transforme un anneau de 16 LED adressables en un arc-en-ciel qui tourne. Un seul fil de données fixe la couleur de chaque LED.

## complete

L’arc-en-ciel tourne. Chaque LED transmet les données à la suivante, donc un seul fil les atteint toutes les seize. N’importe quelle pièce à LED adressables fonctionne pareil : seul le nombre de LED change.

## step:add-ring

Une alimentation USB envoie 5 V au rail rouge, et la carte prend son énergie là. La carte a un Programme en **C** qui fait un arc-en-ciel. Sélectionne la carte pour le lire.

Ajoute l’**anneau de LED RVB (16 LED)**, avec une **résistance de 330 Ω** de **D6** à son **DIN**. Ajoute un **condensateur de 1000 µF** entre les rails. Relie le **VCC** de l’anneau à **+** et **GND** à **−**.

## step:run-it

Appuie sur **Lancer**. Les seize LED s’allument, dans toutes les couleurs de l’arc-en-ciel, et les couleurs tournent autour de l’anneau.

## tip:run-it

Appuie sur **Lancer** et regarde l’anneau.

## hint:needs-ring

Fais glisser un **anneau de LED RVB (16 LED)** du tiroir **Composants**.

## hint:ring-not-powered

L’anneau a besoin de **VCC** sur le rail rouge **+** et de **GND** sur le rail bleu **−**.

## hint:needs-capacitor

Ajoute un **condensateur de 1000 µF** entre les rails : **+** à **+**, **−** à **−**.

## hint:ring-dark

L’anneau reste éteint. Vérifie que la **résistance de 330 Ω** va de **D6** à **DIN**, pas à **DOUT**. Puis appuie sur **Lancer**.

## deeper:hue

Le Programme choisit une couleur pour chaque LED selon sa teinte, un nombre de 0 à 255 qui fait le tour du cercle chromatique. La LED 0 reçoit le nombre de départ et chaque LED suivante en reçoit 16 de plus. À chaque tour, le nombre de départ avance un peu, et l’arc-en-ciel tourne.
