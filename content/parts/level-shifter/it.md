<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **traslatore di livello** permette alla logica a 5 V e a quella a 3,3 V di parlarsi in sicurezza. Questo ha quattro canali e i segnali possono passare in entrambe le direzioni.

È una piccola scheda con un lato a bassa tensione (LV) e uno ad alta tensione (HV). Collega LV a 3,3 V, HV a 5 V e la massa a entrambi. Ogni canale usa un transistor con una resistenza di pull-up su ogni lato, quindi ogni lato sta alla sua alimentazione.

Usalo ogni volta che una scheda a 5 V e una a 3,3 V devono scambiarsi segnali, così i 5 V non arrivano mai ai pin a 3,3 V.
