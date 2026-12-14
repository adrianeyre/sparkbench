<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **SIM800L** est un petit téléphone mobile 2G sur une carte. Un programme lui envoie des **commandes AT** par la liaison série (par exemple `AT+CMGS` pour envoyer un SMS), et il peut envoyer et lire des **SMS**, passer des **appels** et utiliser le **GPRS** pour des requêtes web. Ici, les SMS et les appels vont au **téléphone simulé**, et les requêtes web au **réseau fictif** ; aucun vrai réseau n'est jamais utilisé.

L'alimentation est la partie difficile. VCC a besoin de **3,4–4,4 V**, par exemple une cellule Li-ion ou un convertisseur abaisseur, et doit fournir des **pics de 2 A** à chaque émission. La broche 3,3 V d'une carte n'y arrive pas, alors la tension chute, le module **décroche** et redémarre. **Le 5 V l'abîme.** Place un gros condensateur (environ 1000 µF) entre VCC et GND pour aider pendant les pics.

Ses RXD et TXD sont en logique **2,8 V** : les broches d'une carte en 3,3 V lui conviennent ; depuis une carte en 5 V, abaisse TX avec un diviseur. Utilise le stimulus **Réseau mobile** pour affaiblir le signal ; à 0, il ne trouve pas le réseau. Il convient aux alarmes qui t'envoient un SMS, aux interrupteurs à distance et aux traceurs loin du Wi-Fi.
