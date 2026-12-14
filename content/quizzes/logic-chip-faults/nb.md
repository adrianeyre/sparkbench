## title

Feil i logikkbrikker

## summary

Tellere, vipper, buffere og optokoblere har hver én feil. Finn den.

## question:counter-clear-high

Klokka blinker, men LED-ene på telleren endrer seg aldri. Hvilken ledning er feil?

## hint:counter-clear-high

Clear-inngangen på en teller må være lav for at den skal telle.

## explain:counter-clear-high

Den ekstra ledningen holder clear-inngangen på telleren høy. En teller som holdes i clear kan ikke telle: utgangene forblir lave.

## question:counter-unpowered

Klokka blinker, men LED-ene på telleren forblir mørke. Hvilken ledning er feil?

## hint:counter-unpowered

Pinne 14 er +forsyningen til brikken.

## explain:counter-unpowered

Ledningen til pinne 14 sitter én kolonne ved siden av, så telleren har ingen strøm.

## question:flip-flop-no-feedback

Vippen skal få LED-en til å blinke med halv klokkehastighet. LED-en forblir mørk. Hvilken ledning er problemet?

## hint:flip-flop-no-feedback

Q̄-utgangen mates tilbake til D-inngangen.

## explain:flip-flop-no-feedback

Ledningen fra D (pinne 2) sitter utenfor raden sin. Uten noe på D bytter ikke vippen.

## question:flip-flop-ground-wrong

Den gule klokka blinker, men LED-en på vippen forblir mørk. Hvilken ledning er feil?

## hint:flip-flop-ground-wrong

Pinne 7 er −forsyningen til brikken.

## explain:flip-flop-ground-wrong

Ledningen fra pinne 7 går til +skinnen. Begge forsyningspinnene ligger på +, så vippen har ingen strøm.

## question:schmitt-nand-disabled

Denne Schmitt-NAND-blinkeren skal få LED-en til å blinke. LED-en forblir mørk. Hvilken del er satt feil?

## hint:schmitt-nand-disabled

Bryteren aktiverer porten.

## explain:schmitt-nand-disabled

Aktiveringsbryteren er av. Med én inngang lav forblir NAND-utgangen høy, så klokka går ikke.

## question:buffer-unpowered

Sensoren leser lyst, men LED-en på bufferen forblir mørk. Hvilken ledning er feil?

## hint:buffer-unpowered

Pinne 1 er +forsyningen til denne brikken.

## explain:buffer-unpowered

Ledningen til pinne 1 sitter én kolonne ved siden av, så bufferen har ingen strøm.

## question:buffer-led-backwards

Utgangen på en 74HC4050-buffer er høy, men LED-en forblir mørk. Hva er galt?

## hint:buffer-led-backwards

Sjekk hvilken vei LED-en vender.

## explain:buffer-led-backwards

LED-en vender feil vei, så ingen strøm går gjennom.

## question:opto-input-open

Bryteren er på, men LED-en på optokobleren forblir mørk. Hvilken ledning er problemet?

## hint:opto-input-open

Den indre LED-en i brikken trenger en vei tilbake til −.

## explain:opto-input-open

Ledningen fra katoden på brikken (pinne 2) til − sitter utenfor raden sin. Den indre LED-en har ingen returvei, så den lyser aldri, og ingenting krysser gapet.

## question:opto-weak-input

Bryteren er på, men utgangs-LED-en på denne 4N35-en er nesten mørk. Hvilken del har feil verdi?

## hint:opto-weak-input

Les av verdien på inngangsmotstanden.

## explain:opto-weak-input

Inngangsmotstanden er 1 MΩ, så bare noen få µA flyter i den indre LED-en i brikken. Nesten ikke noe lys krysser gapet.
