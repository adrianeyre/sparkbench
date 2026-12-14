<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ce **LCD 1602** a une petite carte au dos appelée adaptateur I2C. L'adaptateur transforme deux fils I2C, SDA et SCL, en 16 fils dont l'écran a besoin. L'écran n'utilise donc que quatre broches : alimentation, masse, SDA et SCL.

L'adaptateur répond à l'adresse 0x27 ou 0x3F. Il a un bouton bleu pour le contraste, et un cavalier qui doit être en place pour que le rétroéclairage s'allume.

On l'utilise pour du texte quand une carte a peu de broches de libres.
