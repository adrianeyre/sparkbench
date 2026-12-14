<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **nivåomvandlare** låter 5 V-logik och 3,3 V-logik prata säkert med varandra. Den här har fyra kanaler, och signaler kan gå i båda riktningarna.

Det är ett litet kort med en lågspänningssida (LV) och en högspänningssida (HV). Koppla LV till 3,3 V, HV till 5 V och jord till båda. Varje kanal använder en transistor med ett pull-up-motstånd på varje sida, så varje sida vilar på sin egen matning.

Använd den när ett 5 V-kort och ett 3,3 V-kort måste dela signaler, så att 5 V aldrig når 3,3 V-pinnarna.
