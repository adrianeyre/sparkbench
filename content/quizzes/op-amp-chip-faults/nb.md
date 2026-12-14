## title

Feil på operasjonsforsterkerbrikker

## summary

Hver operasjonsforsterker skulle tent en LED. Finn den ene feilen i hver krets.

## question:tl072-unpowered

LED-en forblir mørk. Hvilken ledning sitter på feil sted?

## hint:tl072-unpowered

Pinne 8 på brikken er forsyningen. Følg ledningen.

## explain:tl072-unpowered

Ledningen til pinne 8 er én kolonne unna, så TL072 har ingen strøm, og utgangen forblir på 0 V.

## question:ne5532-led-backwards

Utgangen på NE5532 er høy, men LED-en forblir mørk. Hva er galt?

## hint:ne5532-led-backwards

Sjekk hvilken vei LED-en vender.

## explain:ne5532-led-backwards

LED-en vender feil vei, så den blokkerer strømmen fra utgangen.

## question:mcp6002-ground

LED-en forblir mørk. Hvilken ledning går til feil skinne?

## hint:mcp6002-ground

Pinne 4 på brikken må gå til −.

## explain:mcp6002-ground

Ledningen fra pinne 4 går til +-skinnen. Begge forsyningspinnene er på +, så MCP6002 har ingen strøm.

## question:lm2904-reference

LM2904 tenner aldri LED-en. Hvilken del har feil innstilling?

## hint:lm2904-reference

−-inngangen må holde seg under +-inngangen, som sitter på omtrent 4,1 V.

## explain:lm2904-reference

Knotten er skrudd helt opp, så −-inngangen sitter nær 4,75 V. Det er over +-inngangen på 4,1 V, så utgangen forblir lav.

## question:tl071-follower-loose

LED-en på TL071-følgeren forblir mørk. Hvilken del sitter på feil sted?

## hint:tl071-follower-loose

Sjekk at hvert av bena på LED-motstanden deler rad med noe.

## explain:tl071-follower-loose

Det ene benet på LED-motstanden sitter i en rad for seg selv, så utgangen kan ikke nå LED-en.
