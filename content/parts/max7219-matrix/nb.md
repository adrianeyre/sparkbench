<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Denne **LED-matrisen** har 64 røde LED-er i et 8 ganger 8-kvadrat. En MAX7219-brikke på kortet tenner dem, én rad om gangen, raskere enn øyet kan se.

Den snakker over SPI på DIN, CLK og CS. DOUT-pinnen sender data videre til neste modul, så du kan koble fire eller flere i kjede på rad. Modulene i kjeden kan rulle en melding fra den ene til den neste.

Den brukes til rullende skilt, ikoner og enkle spill.
