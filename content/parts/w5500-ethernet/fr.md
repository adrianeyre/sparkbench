<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **module W5500** donne à une carte l'**Ethernet** filaire. La puce W5500 fait elle-même le travail réseau difficile ; la carte lui parle en **SPI** (SCK, MOSI, MISO et la sélection de puce **SCS**), donc chaque module sur le bus a besoin de sa propre broche CS. Ici, son câble le relie au **réseau fictif**, où un programme peut demander une adresse et envoyer des requêtes web qui ne quittent jamais ton navigateur.

La puce fonctionne en **3,3 V** : alimente-la par la broche **3.3V**, ou par **5V**, que son propre régulateur abaisse. Ne mets jamais 5 V sur la broche 3.3V. Ses broches de signal acceptent sans problème une carte en 5 V. Il consomme environ 100 mA, plus que beaucoup de composants.

Utilise le stimulus **Câble Ethernet branché** pour débrancher le câble : la liaison tombe et les requêtes échouent. Il convient aux stations météo, aux enregistreurs de données et aux contrôleurs de maison branchés sur un routeur.
