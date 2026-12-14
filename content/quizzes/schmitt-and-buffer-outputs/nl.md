## title

Schmitt-poorten en buffers

## summary

Voorspel de uitgang van Schmitt-poorten, buffers en een niveauomzetter.

## question:not-ls04

Een 74LS04 NIET-poort op 5 V heeft zijn ingang laag en stuurt een belasting van 1 kΩ aan. Ongeveer welke stroom loopt er in de belasting?

## explain:not-ls04

Laag erin geeft hoog eruit. De 74LS-uitgang gedraagt zich als 100 Ω in serie met 5 V, dus de stroom is 5 V ÷ 1100 Ω, ongeveer 4,5 mA.

## question:schmitt-hct14

Een 74HCT14 Schmitt-inverter op 5 V heeft zijn ingang laag. Welke spanning staat er op zijn uitgang, met een belasting van 10 kΩ?

## explain:schmitt-hct14

Een Schmitt-inverter draait zijn ingang nog steeds om. Laag erin geeft hoog eruit: ongeveer 5 V.

## question:schmitt-ls14

Een 74LS14 Schmitt-inverter op 5 V heeft zijn ingang laag en stuurt een belasting van 1 kΩ aan. Ongeveer welke stroom loopt er in de belasting?

## explain:schmitt-ls14

Laag erin geeft hoog eruit. Met de 100 Ω van de 74LS-uitgang is de stroom ongeveer 5 V ÷ 1100 Ω, oftewel 4,5 mA.

## question:schmitt-cd40106

Een CD40106 Schmitt-inverter op 5 V heeft zijn ingang laag. Welke spanning staat er op zijn uitgang, met een belasting van 10 kΩ?

## explain:schmitt-cd40106

Laag erin geeft hoog eruit: ongeveer 5 V.

## question:schmitt-nand-hc132

Een 74HC132 Schmitt-NAND-poort op 5 V heeft beide ingangen laag. Welke spanning staat er op zijn uitgang, met een belasting van 10 kΩ?

## explain:schmitt-nand-hc132

NAND is hoog, tenzij beide ingangen hoog zijn. Beide zijn laag, dus de uitgang is 5 V.

## question:schmitt-nand-cd4093

Een CD4093 Schmitt-NAND-poort op 5 V heeft één ingang hoog en één laag. Welke spanning staat er op zijn uitgang, met een belasting van 10 kΩ?

## explain:schmitt-nand-cd4093

Eén ingang is laag, dus de NAND-uitgang is hoog: ongeveer 5 V.

## question:buffer-cd4050

Een CD4050-buffer op 5 V heeft zijn ingang door een schakelaar hoog gehouden. Welke spanning staat er op zijn uitgang, met een belasting van 10 kΩ?

## explain:buffer-cd4050

Een buffer kopieert zijn ingang, maar met een sterke uitgang. Hoog erin geeft hoog eruit: ongeveer 5 V.

## question:buffer-hc4050

Een 74HC4050-buffer op 5 V heeft zijn ingang door een schakelaar hoog gehouden en stuurt een belasting van 1 kΩ aan. Ongeveer welke stroom loopt er in de belasting?

## explain:buffer-hc4050

Hoog erin geeft hoog eruit. De uitgang van deze buffer gedraagt zich als ongeveer 200 Ω in serie met 5 V, dus de belasting voert ongeveer 5 V ÷ 1200 Ω, en dat is 4,2 mA.

## question:level-shifter-high-side

Een niveauomzetter verbindt een 3,3 V-kant en een 5 V-kant. Als er niets is ingedrukt, welke spanning staat er op pin HV1 van de 5 V-kant?

## explain:level-shifter-high-side

Elk kanaal heeft aan beide kanten een pull-up. Zonder signaal dat hem laag trekt, staat HV1 op de 5 V van de hoge kant.
