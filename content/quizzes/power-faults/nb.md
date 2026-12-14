## title

Strømfeil

## summary

Regulatorer og forsyninger som gir feil spenning eller ingen. Finn feilen.

## question:no-input

LED-en til regulatoren forblir mørk. Hvilken ledning er feil?

## hint:no-input

Er IN-benet på regulatoren koblet til +-skinnen?

## explain:no-input

Ledningen til IN-benet på regulatoren går ingen steder. Ingen spenning når regulatoren, så det kommer ingenting ut av den.

## question:no-output

LED-en forblir mørk, men forsyningen er i orden. Hvilken del er feil?

## hint:no-output

En regulator trenger alle tre bena koblet. Hvilket ben står alene?

## explain:no-output

OUT-benet står i en rad for seg selv, så ingenting kobler det til LED-en. Regulatoren virker, men spenningen når aldri lasten.

## question:output-short

LED-en forblir mørk og regulatoren blir varm. Hva er galt?

## hint:output-short

Er det noe som kobler utgangen på regulatoren rett til −-skinnen?

## explain:output-short

Denne ledningen kobler utgangen rett til −-skinnen. Regulatoren er kortsluttet, og den blir varm av å prøve å presse strøm gjennom den.

## question:cap-backwards

Den store kondensatoren på inngangen til regulatoren hovner opp og svikter. Hva er galt?

## hint:cap-backwards

En elektrolyttkondensator har et langt +-ben. Hvilken vei vender den?

## explain:cap-backwards

Kondensatoren vender feil vei. En elektrolyttkondensator tåler bare omtrent 1 V baklengs, så den tar skade.

## question:supply-too-low

Denne 7805-en skulle gi 5 V, men utgangen er lavere og LED-en lyser svakt. Hvilken del er feil?

## hint:supply-too-low

En 7805 trenger minst 7 V på inngangen. Hva får den?

## explain:supply-too-low

Benkforsyningen er satt til 3 V. En 7805 trenger omtrent 2 V mer enn utgangen, så den kan ikke nå 5 V fra det. Skru forsyningen opp til 9 V eller mer.

## question:led-too-much

LED-en på batteriet blinker og dør. Hvilken del er feil?

## hint:led-too-much

Sjekk verdien på motstanden.

## explain:led-too-much

Motstanden er bare 1 Ω. Da presser en 6 V batteripakke altfor mye strøm gjennom LED-en, og den brenner opp. Omtrent 330 Ω er riktig.
