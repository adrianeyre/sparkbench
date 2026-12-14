## title

Fejl på operationsforstærkerchips

## summary

Hver operationsforstærker skulle tænde en LED. Find den ene fejl i hvert kredsløb.

## question:tl072-unpowered

LED'en forbliver mørk. Hvilken ledning sidder det forkerte sted?

## hint:tl072-unpowered

Chippens ben 8 er dens forsyning. Følg dens ledning.

## explain:tl072-unpowered

Ledningen til ben 8 er en kolonne ved siden af, så TL072 har ingen strøm, og dens udgang forbliver på 0 V.

## question:ne5532-led-backwards

NE5532's udgang er høj, men LED'en forbliver mørk. Hvad er der galt?

## hint:ne5532-led-backwards

Tjek, hvilken vej LED'en vender.

## explain:ne5532-led-backwards

LED'en vender forkert, så den blokerer strømmen fra udgangen.

## question:mcp6002-ground

LED'en forbliver mørk. Hvilken ledning går til den forkerte skinne?

## hint:mcp6002-ground

Chippens ben 4 skal gå til −.

## explain:mcp6002-ground

Ledningen fra ben 4 går til +-skinnen. Begge forsyningsben er på +, så MCP6002 har ingen strøm.

## question:lm2904-reference

LM2904 tænder aldrig LED'en. Hvilken del har den forkerte indstilling?

## hint:lm2904-reference

−-indgangen skal blive under +-indgangen, som sidder på ca. 4,1 V.

## explain:lm2904-reference

Knappen er drejet helt op, så −-indgangen sidder nær 4,75 V. Det er over +-indgangen på 4,1 V, så udgangen forbliver lav.

## question:tl071-follower-loose

TL071-følgerens LED forbliver mørk. Hvilken del sidder det forkerte sted?

## hint:tl071-follower-loose

Tjek, at hvert af benene på LED'ens modstand deler række med noget.

## explain:tl071-follower-loose

Det ene ben på LED'ens modstand sidder i en række for sig, så udgangen kan ikke nå LED'en.
