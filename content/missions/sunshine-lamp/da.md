## title

Sollyslampe

## summary

Tænd en lampe med et solpanel, og se hvad der sker om natten.

## complete

Du har tændt en lampe med sollys. Inverteren laver panelets jævnstrøm om til netstrøm. Om natten giver panelet ingenting, så en sollampe skal også have et batteri.

## step:add-inverter

Tilføj en **inverter**. Forbind dens DC-indgang + og − til solpanelets + og −.

## step:add-lamp

Tilføj en **lampefatning** på inverterens fase og nul, og sæt dens **Pærens effekt** til 25 W. Tryk på **Kør**. Træk så panelets **Sollys** ned til 0.

## tip:add-inverter

Tilføj en inverter. Dens DC-indgang + går til panelets +, og dens DC-indgang − til panelets −.

## tip:add-lamp

Tilføj en lampefatning med sin fase og nul på inverterens fase og nul.

## hint:no-inverter

Tilføj en inverter. Dens DC-indgang + går til panelets +, og dens DC-indgang − til panelets −.

## hint:no-lamp

Tilføj en lampefatning med sin fase og nul på inverterens fase og nul.

## hint:never-lit

Lampen har ikke lyst endnu. I fuld sol burde inverteren starte. Sidder lampen på inverterens udgang?

## hint:still-lit

Lampen lyser stadig. Træk solpanelets **Sollys** ned til 0.

## deeper:night

Uden sollys giver panelet ingen strøm. Inverterens indgang falder under 80 % af 24 V, så den slukker i stedet for at tømme sin kilde. En batteribackup løser det.
