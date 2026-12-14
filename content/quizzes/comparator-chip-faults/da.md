## title

Fejl på komparatorchips

## summary

Hver komparator burde trække sin udgang lav og tænde LED'en. Find ud af, hvad der forhindrer det.

## question:lm2903-unpowered

LED'en forbliver mørk. Hvilken ledning sidder det forkerte sted?

## hint:lm2903-unpowered

En chip skal have strøm på sit forsyningsben. Følg det hen til +-skinnen.

## explain:lm2903-unpowered

Ledningen til LM2903's forsyningsben er en kolonne ved siden af. Uden strøm kan den ikke trække sin udgang lav.

## question:lm2903-led-backwards

LM2903 trækker lavt, men LED'en forbliver mørk. Hvad er der galt?

## hint:lm2903-led-backwards

Hvilken vej skal LED'en vende, mellem + og udgangen?

## explain:lm2903-led-backwards

LED'en vender forkert, så den blokerer strømmen ind i udgangen.

## question:lm2901-reference

LED'en forbliver mørk. Hvilken modstand har den forkerte værdi?

## hint:lm2901-reference

+-indgangen skal være under −-indgangen. Hvilken modstand bestemmer +-indgangen?

## explain:lm2901-reference

Den nederste modstand på +-indgangen er 47 kΩ, ikke 4,7 kΩ. Det løfter +-indgangen op over −-indgangen, så LM2901's udgang forbliver slukket.

## question:lm2901-unpowered

LED'en forbliver mørk. Hvilken ledning sidder det forkerte sted?

## hint:lm2901-unpowered

Chippens ben 3 er dens forsyning.

## explain:lm2901-unpowered

Ledningen til ben 3 er en kolonne ved siden af, så LM2901 har ingen strøm.
