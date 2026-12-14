## title

Une croix sur une grille de LED

## summary

Une grille 8×8 compte 64 LED adressables. Dessine une diagonale rouge et une diagonale bleue qui forment une croix.

## complete

La croix est dessinée. Les 64 LED forment une seule longue chaîne qui serpente d’avant en arrière, donc une ligne sur deux est parcourue à l’envers. Une petite fonction du programme transforme un x et un y en place de la LED dans la chaîne.

## step:add-grid

Une alimentation USB envoie 5 V au rail rouge. La carte a un programme en **C** qui dessine deux diagonales. Sélectionne la carte pour le lire.

Ajoute la **Matrice de LED RVB 8×8**, avec une **résistance de 330 Ω** de **D6** à son **DIN**. Ajoute un **condensateur de 1000 µF** entre les rails. Relie **VCC** de la grille à **+** et **GND** à **−**.

## step:run-it

Appuie sur **Lancer**. Une diagonale rouge et une diagonale bleue se croisent au milieu. Seize LED sont allumées.

## tip:run-it

Appuie sur **Lancer** et regarde la grille.

## hint:needs-grid

Fais glisser une **Matrice de LED RVB 8×8** du tiroir **Composants**.

## hint:grid-not-powered

La grille a besoin de **VCC** sur le rail **+** rouge et de **GND** sur le rail **−** bleu.

## hint:needs-capacitor

Ajoute un **condensateur de 1000 µF** entre les rails : **+** à **+**, **−** à **−**.

## hint:grid-dark

La grille est éteinte. Vérifie que la **résistance de 330 Ω** va de **D6** à **DIN**, pas à **DOUT**. Puis appuie sur **Lancer**.

## deeper:snake

Câbler la chaîne en serpent évite les longs fils : la fin d’une ligne est juste à côté du début de la suivante. Le prix à payer est dans le programme. Sur les lignes impaires, le numéro de la LED va de droite à gauche, donc la fonction compte à rebours depuis la fin de la ligne.
