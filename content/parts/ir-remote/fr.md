<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Une **télécommande IR** est une petite télécommande à main avec 21 touches. Une pile bouton à l'intérieur l'alimente, et une LED infrarouge à son bout envoie la lumière. Elle se pose sur l'établi à côté de la plaque d'essai, sans rien à câbler.

Maintiens une touche pendant une exécution et la télécommande envoie le **message IR** de cette touche en code NEC. Le message contient le réglage **Adresse** de la télécommande (0 sauf si tu le changes) et la commande de la touche. Continue à maintenir et elle envoie un court code de répétition toutes les 108 ms, jusqu'à ce que tu relâches. Tout récepteur IR qui n'est pas couvert l'entend.

Tu peux cliquer ou toucher les touches, ou utiliser le clavier quand la télécommande est sélectionnée. Les chiffres vont de 0 à 9, et les autres touches ont des lettres : survole une touche pour voir son raccourci.

Chaque touche envoie son propre numéro de commande, comme sur une télécommande de kit courante. Power est 0x45, Mode 0x46 et Mute 0x47. Volume bas est 0x44, Haut 0x40 et Volume haut 0x43. Gauche est 0x07, OK 0x15 et Droite 0x09. Bas est 0x19 et Retour 0x0D. Les chiffres sont 0 = 0x16, 1 = 0x0C, 2 = 0x18, 3 = 0x5E, 4 = 0x08, 5 = 0x1C, 6 = 0x5A, 7 = 0x42, 8 = 0x52 et 9 = 0x4A.

Utilise-la pour choisir des couleurs sur une lampe, piloter un robot ou te déplacer dans un menu à l'écran.
