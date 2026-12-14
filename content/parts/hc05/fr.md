<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **HC-05** est un module série Bluetooth. Le texte qu'une carte envoie dans sa broche RXD sort par la broche TXD du module avec lequel il est jumelé, et inversement, à 9600 bauds. Pour la carte, c'est simplement un port série.

Deux HC-05 se jumellent quand ils ont le même nom de jumelage et que l'un est maître et l'autre esclave. Active **Téléphone simulé** dans les Réglages d'un esclave et il se jumelle avec un faux téléphone. Tu peux lire et saisir le texte de ce téléphone dans le Moniteur réseau. La broche STATE est à HIGH tant qu'il est jumelé.

Maintiens EN à HIGH au démarrage et il démarre en mode commandes AT à 38400 bauds. Il répond alors à des commandes comme `AT`, `AT+NAME?` et `AT+ROLE=1`, qui changent son nom et son rôle. Le module accepte de 3,6 V à 6 V sur VCC, mais RXD est une entrée de 3,3 V. Depuis une carte en 5 V, passe par un diviseur (1 kΩ et 2 kΩ) pour alimenter RXD.
