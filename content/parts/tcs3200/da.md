<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TCS3200** er en farvesensor, der svarer med en firkantbølge på sit OUT-ben. Jo stærkere lyset gennem det valgte filter, jo højere frekvens. Et board måler den med `pulseIn`, og du kan se den på et oscilloskop.

Benene S2 og S3 vælger filteret: begge lave for rød, lav og høj for blå, høj og lav for klar (intet filter), begge høje for grøn. Benene S0 og S1 skalerer frekvensen: begge lave slukker udgangen, derefter 2%, 20% eller 100% af fuld hastighed. OE lav tænder udgangen.

Den sidder på et firkantet print med sensorchippen i midten og fire hvide LED'er rundt om, som lyser på det, der er foran. Den passer til farvesorteringsmaskiner og linjefølgere, der kan kende forskel på farver.
