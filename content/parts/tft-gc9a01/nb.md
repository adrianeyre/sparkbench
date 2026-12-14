<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **rund TFT-skjerm** viser alle farger i en sirkel som er 1,28 tommer bred. Minnet holder fortsatt et firkantet bilde på 240 ganger 240 piksler, men bare sirkelen i midten synes: alt du tegner i hjørnene, havner utenfor glasset.

Den snakker over SPI på SCL (klokken) og SDA (dataene). CS velger den, DC sier om det er kommando eller data, og RST starter den på nytt. BL slår av bakgrunnslyset når den trekkes lav.

Tegn runde ting med midten i piksel (120, 120): skiver, målere og klokkevisere passer perfekt.

Den brukes til skiver, målere og urskiver på smartklokker.
