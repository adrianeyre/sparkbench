<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Układ **inwertera Schmitta (74LS14)** zawiera sześć inwerterów z wejściami wyzwalacza Schmitta. Każdy przełącza się przy wyższym napięciu w górę niż w dół, więc ignoruje drobne chwiejności sygnału.

To układ z 14 wyprowadzeniami, wcięcie oznacza pin 1, pin 14 idzie do +5 V, a pin 7 do masy. Należy do rodziny TTL typu LS, czyli low-power Schottky, i potrzebuje 5 V.

Z rezystorem i kondensatorem tworzy prosty oscylator, czyli obwód, który sam tyka włączony i wyłączony. Używa się go też do eliminowania drgań styków, czyli oczyszczania drżącego sygnału z przycisku.
