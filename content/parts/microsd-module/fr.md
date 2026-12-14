<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **module de carte microSD** tient une carte microSD pour qu'une carte puisse y enregistrer des fichiers, comme un journal de mesures toutes les quelques secondes. La carte parle à la carte microSD en SPI : SCK, MOSI, MISO et CS. Les fichiers que tu écris apparaissent dans le panneau **Carte SD** pendant que l'Exécution continue, où tu peux les lire ou les télécharger.

Il est monté sur une petite carte bleue avec six broches : GND, VCC, MISO, MOSI, SCK et CS. Une carte microSD a besoin de 3,3 V, donc la carte porte un régulateur et un convertisseur de niveau. Donne 5 V à VCC : en 3,3 V, le régulateur ne suit pas et la carte microSD reste muette. Les broches d'entrée acceptent des signaux 5 V, et MISO répond en 3,3 V, que les cartes 5 V lisent quand même comme un niveau haut.

La carte microSD est ici fictive : elle contient un système de fichiers de type FAT qui vit dans l'Exécution. Appuie sur **Réinitialiser** et la carte est de nouveau vide. Retirer la carte ou couper le courant garde ses fichiers. Une carte s'écrit par blocs de 512 octets, donc le texte n'y arrive que quand le fichier est vidé ou fermé.
