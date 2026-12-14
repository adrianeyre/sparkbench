<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **lecteur RFID RC522** lit des cartes et des badges tenus à quelques centimètres, par radio à 13,56 MHz. La boucle de cuivre autour de la carte est son antenne. Chaque carte a un identifiant unique, son UID, qu'une carte lit en SPI pour distinguer une carte d'une autre.

Les cartes sont des MIFARE Classic 1K : en plus de l'UID, chacune contient 1 Ko de mémoire en 64 blocs de 16 octets. Un Programme peut lire et écrire les blocs une fois qu'il a donné la bonne clé, donc une carte peut porter un nom, un solde ou un compteur. Le bloc 0 contient l'UID et ne peut pas être modifié.

Dans le simulateur, le Stimulus **Badge devant le lecteur** présente au lecteur la carte, le badge ou une carte inconnue, ou rien. Chacun a son propre UID, et ce qu'un Programme écrit sur une carte y reste pour le reste de l'Exécution.

Il fonctionne uniquement en 3,3 V : 5 V sur sa Broche 3.3V l'abîme. Sa Broche SDA est la sélection de puce SPI.

Il convient aux serrures, à l'identification et à tout ce qui s'ouvre avec la bonne carte.
