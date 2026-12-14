## title

Fejl i logikchips

## summary

Tællere, flip-flops, buffere og optokoblere har hver en fejl. Find den.

## question:counter-clear-high

Clocken blinker, men tællerens LED'er ændrer sig aldrig. Hvilken ledning er forkert?

## hint:counter-clear-high

En tællers clear-indgang skal forblive lav for at tælle.

## explain:counter-clear-high

Den ekstra ledning holder tællerens clear-indgang høj. En tæller, der holdes i clear, kan ikke tælle: dens udgange forbliver lave.

## question:counter-unpowered

Clocken blinker, men tællerens LED'er forbliver mørke. Hvilken ledning er forkert?

## hint:counter-unpowered

Ben 14 er chippens +forsyning.

## explain:counter-unpowered

Ledningen til ben 14 sidder en kolonne ved siden af, så tælleren har ingen strøm.

## question:flip-flop-no-feedback

Flip-floppen skal få sin LED til at blinke med halv clockhastighed. LED'en forbliver mørk. Hvilken ledning er problemet?

## hint:flip-flop-no-feedback

Q̄-udgangen føres tilbage til D-indgangen.

## explain:flip-flop-no-feedback

Ledningen fra D (ben 2) sidder uden for sin række. Uden noget på D skifter flip-floppen ikke.

## question:flip-flop-ground-wrong

Den gule clock blinker, men flip-floppens LED forbliver mørk. Hvilken ledning er forkert?

## hint:flip-flop-ground-wrong

Ben 7 er chippens −forsyning.

## explain:flip-flop-ground-wrong

Ledningen fra ben 7 går til +skinnen. Begge forsyningsben ligger på +, så flip-floppen har ingen strøm.

## question:schmitt-nand-disabled

Denne Schmitt-NAND-blinker skal få sin LED til at blinke. LED'en forbliver mørk. Hvilken del er sat forkert?

## hint:schmitt-nand-disabled

Kontakten aktiverer porten.

## explain:schmitt-nand-disabled

Aktiveringskontakten er slukket. Med en indgang lav forbliver NAND-udgangen høj, så clocken kører ikke.

## question:buffer-unpowered

Sensoren læser lyst, men bufferens LED forbliver mørk. Hvilken ledning er forkert?

## hint:buffer-unpowered

Ben 1 er denne chips +forsyning.

## explain:buffer-unpowered

Ledningen til ben 1 sidder en kolonne ved siden af, så bufferen har ingen strøm.

## question:buffer-led-backwards

Udgangen på en 74HC4050-buffer er høj, men dens LED forbliver mørk. Hvad er der galt?

## hint:buffer-led-backwards

Tjek, hvilken vej LED'en vender.

## explain:buffer-led-backwards

LED'en vender forkert, så der løber ingen strøm.

## question:opto-input-open

Kontakten er tændt, men optokoblerens LED forbliver mørk. Hvilken ledning er problemet?

## hint:opto-input-open

Chippens indre LED har brug for en vej tilbage til −.

## explain:opto-input-open

Ledningen fra chippens katode (ben 2) til − sidder uden for sin række. Den indre LED har ingen returvej, så den lyser aldrig, og intet krydser hullet.

## question:opto-weak-input

Kontakten er tændt, men denne 4N35's udgangs-LED er næsten mørk. Hvilken del har den forkerte værdi?

## hint:opto-weak-input

Aflæs indgangsmodstandens værdi.

## explain:opto-weak-input

Indgangsmodstanden er 1 MΩ, så kun nogle få µA løber i chippens indre LED. Næsten intet lys krydser hullet.
