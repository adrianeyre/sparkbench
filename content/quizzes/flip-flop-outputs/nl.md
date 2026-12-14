## title

Flipflops gezet en gewist

## summary

De PRE- en CLR-pins van een flipflop forceren zijn uitgang zonder klok. Voorspel het resultaat.

## question:d-hct74-preset

Bij een 74HCT74 wordt de PRE-ingang (pin 4) laag gehouden. Dat forceert Q (pin 5) hoog. Welke spanning staat er op Q, met een belasting van 10 kΩ?

## explain:d-hct74-preset

PRE is een laag-actieve ingang: hem laag trekken zet Q hoog, wat de klok en D ook doen. Q zit op ongeveer 5 V.

## question:d-ls74-clear

Bij een 74LS74 wordt de CLR-ingang (pin 1) laag gehouden. Dat forceert Q laag, dus Q̄ (pin 6) gaat hoog. Welke stroom loopt er in een belasting van 1 kΩ op Q̄?

## explain:d-ls74-clear

CLR is laag-actief: hem laag trekken wist Q, dus Q̄ is hoog. De 74LS-uitgang gedraagt zich als 100 Ω in serie met 5 V: 5 V ÷ 1100 Ω is ongeveer 4,5 mA.

## question:jk-hct112-clear

Bij een 74HCT112 wordt de CLR-ingang (pin 15) laag gehouden. Dat forceert Q laag, dus Q̄ (pin 6) gaat hoog. Welke spanning staat er op Q̄, met een belasting van 10 kΩ?

## explain:jk-hct112-clear

CLR is laag-actief. Hij wist Q, dus Q̄ is hoog: ongeveer 5 V.

## question:jk-ls112-preset

Bij een 74LS112 wordt de PRE-ingang (pin 4) laag gehouden. Dat forceert Q (pin 5) hoog. Welke stroom loopt er in een belasting van 1 kΩ op Q?

## explain:jk-ls112-preset

PRE is laag-actief: hij zet Q hoog. De 74LS-uitgang gedraagt zich als 100 Ω in serie met 5 V, dus de stroom is ongeveer 5 V ÷ 1100 Ω, 4,5 mA.
