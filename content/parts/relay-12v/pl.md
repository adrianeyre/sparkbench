<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Przekaźnik** to przełącznik uruchamiany elektromagnesem. Ten ma cewkę 12 V: gdy na cewce jest około 12 V, przyciąga metalowe ramię i przełącznik się przełącza.

To małe pudełko z dwoma pinami cewki i trzema pinami przełącznika: COM (wspólny), NO (normalnie otwarty) i NC (normalnie zamknięty). COM łączy się z NC, gdy cewka jest wyłączona, a z NO, gdy jest włączona. Cewka potrzebuje więcej prądu, niż może dać pin układu, więc steruj nią przez tranzystor, z diodą na cewce, która wychwyci skok po wyłączeniu.

Użyj go, żeby obwód 12 V przełączał osobne, większe obciążenie.
