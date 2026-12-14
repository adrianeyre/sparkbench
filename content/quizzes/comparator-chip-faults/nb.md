## title

Feil på komparatorbrikker

## summary

Hver komparator burde trekke utgangen lavt og tenne LED-en. Finn ut hva som hindrer det.

## question:lm2903-unpowered

LED-en forblir mørk. Hvilken ledning sitter på feil sted?

## hint:lm2903-unpowered

En brikke trenger strøm på forsyningspinnen. Følg den til +-skinnen.

## explain:lm2903-unpowered

Ledningen til forsyningspinnen på LM2903 er én kolonne unna. Uten strøm kan den ikke trekke utgangen lavt.

## question:lm2903-led-backwards

LM2903 trekker lavt, men LED-en forblir mørk. Hva er galt?

## hint:lm2903-led-backwards

Hvilken vei skal LED-en vende, mellom + og utgangen?

## explain:lm2903-led-backwards

LED-en vender feil vei, så den blokkerer strømmen inn i utgangen.

## question:lm2901-reference

LED-en forblir mørk. Hvilken motstand har feil verdi?

## hint:lm2901-reference

+-inngangen må ligge under −-inngangen. Hvilken motstand bestemmer +-inngangen?

## explain:lm2901-reference

Den nederste motstanden på +-inngangen er 47 kΩ, ikke 4,7 kΩ. Det løfter +-inngangen over −-inngangen, så utgangen på LM2901 forblir av.

## question:lm2901-unpowered

LED-en forblir mørk. Hvilken ledning sitter på feil sted?

## hint:lm2901-unpowered

Pinne 3 på brikken er forsyningen.

## explain:lm2901-unpowered

Ledningen til pinne 3 er én kolonne unna, så LM2901 har ingen strøm.
