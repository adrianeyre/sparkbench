## title

Indicateur à bouton sur un petit OLED

## summary

Un bouton règle un nombre de 0 à 1023. Affiche-le sur un OLED étroit de seulement 32 points de haut, avec une barre qui se remplit en proportion.

## complete

Le petit écran suit le bouton. N’importe quel OLED sur ce câblage marcherait : ils partagent tous quatre fils, l’alimentation, la masse, SCL et SDA, et le programme choisit la taille de l’écran.

## step:add-oled

La carte a un programme en **C**, et un bouton est déjà relié à **A0**. Sélectionne la carte pour lire le programme.

Ajoute un **écran OLED 128×32**. N’importe quel petit OLED du tiroir **Composants** convient, mais prends celui-ci. Relie **GND** à **GND**, **VCC** à **5V**, **SDA** à **A4** et **SCL** à **A5**.

## step:turn-it

Appuie sur **Lancer**. Le nombre et la barre suivent le bouton. Tourne le bouton à fond : la barre remplit l’écran.

## tip:turn-it

Appuie sur **Lancer**, puis monte le bouton.

## hint:needs-oled

Fais glisser un **écran OLED 128×32** depuis le tiroir **Composants**.

## hint:oled-not-wired

L’OLED a besoin de quatre fils : **GND** à **GND**, **VCC** à **5V**, **SDA** à **A4** et **SCL** à **A5**.

## hint:oled-blank

L’écran n’affiche encore rien. Vérifie que **SDA** et **SCL** ne sont pas inversés, puis appuie sur **Lancer**.

## deeper:sizes

L’OLED 128×32 a 128 points en largeur et 32 en hauteur : la moitié de la hauteur du 128×64 courant. Il utilise la même puce et les mêmes quatre fils. Seul le programme change : il indique 32 au lieu de 64.
