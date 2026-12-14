<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **rund TFT-skærm** viser fulde farver i en cirkel på 1,28 tommer i diameter. Dens hukommelse rummer stadig et firkantet billede på 240 gange 240 pixels, men kun cirklen i midten kan ses: Alt, hvad du tegner i hjørnerne, falder uden for glasset.

Den taler over SPI på SCL (clocken) og SDA (dataene). CS vælger den, DC siger kommando eller data, og RST genstarter den. BL slukker baggrundslyset, når den trækkes lav.

Tegn runde ting centreret om pixel (120, 120): skiver, målere og urvisere passer perfekt.

Den bruges til skiver, målere og urskiver på smartwatches.
