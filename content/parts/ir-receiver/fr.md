<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **récepteur IR** capte la lumière infrarouge (IR) invisible d'une télécommande. Il n'écoute que la lumière qui clignote 38 000 fois par seconde (38 kHz), donc le soleil et les lampes ne le trompent pas. Il enlève le clignotement et ne te donne que le motif des salves.

C'est un petit dôme noir sur trois broches. Avec le dôme face à toi, les broches sont OUT, GND et VCC, dans cet ordre. Il fonctionne de 2,7 V à 5,5 V. OUT reste à l'état HAUT et passe à BAS pendant toute la durée de chaque salve, donc il est **actif à l'état bas**.

Une télécommande envoie un **message IR** en code NEC. Il commence par une salve de 9 ms et un silence de 4,5 ms. Viennent ensuite 32 bits : l'adresse, l'adresse inversée, la commande et la commande inversée. Des silences courts entre les salves veulent dire 0 et des silences longs veulent dire 1. Tant qu'une touche est maintenue, la télécommande envoie à la place un court code de répétition.

Sur l'établi, chaque récepteur IR qui n'est pas couvert entend chaque message IR, donc tu n'as rien à orienter. Coche son réglage **Couvert** pour poser une main dessus : il n'entend alors plus rien.

Utilise-le pour commander des lampes, des robots et des menus avec une télécommande, ou pour qu'une carte envoie des messages à une autre avec une LED infrarouge.
