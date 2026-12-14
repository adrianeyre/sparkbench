<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **TP4056-module** laadt één li-ioncel op vanaf 5 V. Verbind 5 V met IN+ en IN−, en de cel met B+ en B−.

Eerst laadt hij met een constante stroom, die wordt bepaald door de programmeerweerstand. Als de cel 4,2 V bereikt, houdt hij 4,2 V vast en zakt de stroom langzaam. Als de stroom klein is, stopt hij. Het rode lampje betekent opladen en het blauwe lampje betekent vol.

OUT+ en OUT− zijn verbonden met de cel, zodat een project erop kan werken. Als de cel heel leeg raakt, koppelt de module OUT− los om hem te sparen. Tijdens het draaien laadt de cel op, dus zijn spanning stijgt.
