<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **grafisk LCD** viser 128 gange 64 mørke pixels på et lyst panel med baggrundslys. Dens ST7920-controller kan tale på otte parallelle dataledninger eller serielt på kun tre.

Til seriel tilstand skal **PSB** bindes til 0 V. Så bliver **RS** chip select (høj for at lytte), **R/W** bærer dataene, og **E** er clocken. Lader du PSB være åben, holder printets pull-up skærmen i parallel tilstand, og den ignorerer de serielle ledninger.

Giv den strøm fra 5 V på VDD og VSS, og tænd baggrundslyset fra BLA (+) og BLK (−). U8g2-biblioteket tegner ind i et billede i hukommelsen og sender det så alt på én gang.

Den bruges til menuer, grafer og stor, letlæselig tekst.
