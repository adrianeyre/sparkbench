<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**2N2646** är en unijunction-transistor, eller UJT. Den har en emitter och två baser. När emitterspänningen når ungefär 0,65 av spänningen mellan de två baserna tänder den. Den släpper igenom en skur av ström och slår sedan av igen.

Den sitter i en liten metallkapsel med tre ben: emitter (E), bas 1 (B1) och bas 2 (B2). Koppla B2 till + via ett motstånd och B1 till jord via ett litet motstånd.

Den används för att göra pulser. En kondensator på emittern laddas via ett motstånd tills UJT:n tänder och tömmer den in i B1. Sedan börjar det om. Varje puls kan tända en tyristor (SCR) eller en TRIAC.

Större motstånd eller kondensatorer gör pulserna långsammare.
