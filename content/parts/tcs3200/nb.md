<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TCS3200** er en fargesensor som svarer med en firkantbølge på OUT-pinnen. Jo sterkere lys gjennom det valgte filteret, desto høyere frekvens. Et kort måler den med `pulseIn`, og du kan se den på et oscilloskop.

Pinnene S2 og S3 velger filter: begge lave for rød, lav og høy for blå, høy og lav for klar (uten filter), begge høye for grønn. Pinnene S0 og S1 skalerer frekvensen: begge lave slår av utgangen, så 2 %, 20 % eller 100 % av full fart. OE lav slår på utgangen.

Den sitter på et firkantet kort med sensorbrikken i midten og fire hvite LED-er rundt, som lyser opp det som er foran. Den passer til fargesorteringsmaskiner og linjefølgere som skiller farger.
