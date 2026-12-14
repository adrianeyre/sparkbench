## title

Des lettres sur un afficheur à segments

## summary

Sept segments ne peuvent dessiner que quelques lettres. Un afficheur 14 segments peut écrire de vrais mots. Fais-lui dire COOL.

## complete

L’afficheur écrit COOL. Quatorze segments par caractère suffisent pour tout l’alphabet, et une petite puce au dos, la HT16K33, reçoit les lettres par I2C.

## step:add-display

La carte a un programme en **C** qui écrit quatre lettres. Sélectionne la carte pour le lire.

Ajoute l’**afficheur 14 segments**. Relie **GND** à **GND**, **VCC** à **5V**, **SDA** à **A4** et **SCL** à **A5**.

## step:run-it

Appuie sur **Lancer**. L’afficheur écrit **COOL**. Change une lettre dans le programme et relance-le.

## tip:run-it

Appuie sur **Lancer** et lis l’afficheur.

## hint:needs-display

Fais glisser un **afficheur 14 segments** depuis le tiroir **Composants**.

## hint:display-not-wired

L’afficheur a besoin de quatre fils : **GND** à **GND**, **VCC** à **5V**, **SDA** à **A4** et **SCL** à **A5**.

## hint:display-dark

L’afficheur est éteint. Vérifie que **SDA** et **SCL** ne sont pas inversés. Le programme le cherche à l’adresse 0x70, alors ne touche pas à son réglage **Adresse**.

## deeper:address

En I2C, chaque composant a une adresse, comme un numéro de maison. Cet afficheur commence à 0x70, et ses pastilles à souder peuvent le décaler jusqu’à 0x77. Le programme doit demander le bon numéro, sinon personne ne répond.
