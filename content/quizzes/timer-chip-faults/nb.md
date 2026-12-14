## title

Feil på timerbrikker

## summary

Hver timerbrikke skulle fått en LED til å blinke. Finn feilen i hver krets.

## question:icm7555-reset

LED-en blinker aldri. Hvilken ledning går til feil skinne?

## hint:icm7555-reset

Pinne 4 (reset) må holdes høy for at timeren skal gå.

## explain:icm7555-reset

Ledningen fra pinne 4 går til −-skinnen. En lav reset stopper ICM7555, og utgangen forblir lav.

## question:tlc555-no-power

LED-en blinker aldri. Hvilken ledning sitter på feil sted?

## hint:tlc555-no-power

Pinne 8 er forsyningen til brikken. Følg ledningen.

## explain:tlc555-no-power

Ledningen til pinne 8 er én kolonne unna, så TLC555 har ingen strøm.

## question:lmc555-led-backwards

LMC555 går, men LED-en lyser aldri. Hva er galt?

## hint:lmc555-led-backwards

Sjekk hvilken vei LED-en vender.

## explain:lmc555-led-backwards

LED-en vender feil vei, så den blokkerer strømmen fra utgangen.

## question:icm7556-second-reset

Den grønne LED-en blinker, men den røde gjør det aldri. Hvilken ledning går til feil skinne?

## hint:icm7556-second-reset

Hver timer har sin egen reset-pinne: 4 og 10.

## explain:icm7556-second-reset

Pinne 10 er koblet til −, så den andre timeren i ICM7556 holdes i reset. Den første timeren går fortsatt.

## question:icm7556-no-power

Ingen av LED-ene blinker. Hvilken ledning sitter på feil sted?

## hint:icm7556-no-power

Pinne 14 er forsyningen til brikken.

## explain:icm7556-no-power

Ledningen til pinne 14 er én kolonne unna, så ingen av timerne har strøm.
