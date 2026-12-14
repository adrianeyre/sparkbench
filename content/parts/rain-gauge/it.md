<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **pluviometro a vaschetta basculante** misura la pioggia. Un imbuto fa gocciolare la pioggia in una piccola altalena con una vaschetta per lato. Quando una si riempie con 0,2794 mm di pioggia si ribalta, si svuota e porta l'altra sotto l'imbuto, e un magnete su di essa chiude per un attimo un interruttore reed.

Ha due fili, A e B: i due capi dell'interruttore. Collega uno a un pin della scheda impostato come INPUT_PULLUP e l'altro a GND, e conta ogni breve impulso LOW, meglio con un interrupt: pioggia in mm = ribaltamenti × 0,2794.

Imposta la **Pioggia** in mm/h durante un'esecuzione; la pioggia forte è 10 mm/h o più.
