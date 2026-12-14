<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Binärräknaren 74HCT393** innehåller två separata 4-bitarsräknare. Var och en räknar pulser på sin klockingång binärt, från 0 upp till 15, och börjar sedan om på 0.

Det är ett chip med 14 ben och ett urtag vid ben 1. Varje räknare har en klockingång, ett återställningsben som sätter den tillbaka till 0 när det tas högt, och fyra utgångar. Räkningen går upp när klockan faller från hög till låg. HCT-chip går på 5 V och accepterar TTL-signalnivåer.

Varje utgång går i halva farten av den före, så den är praktisk för att dela ner en klocka.
