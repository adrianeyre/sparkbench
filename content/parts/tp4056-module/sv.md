<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **TP4056-modul** laddar en Li-ion-cell från 5 V. Koppla 5 V till IN+ och IN−, och cellen till B+ och B−.

Först laddar den med en jämn ström, som bestäms av programmeringsmotståndet. När cellen når 4,2 V håller den 4,2 V och strömmen sjunker sakta. När strömmen är liten slutar den. Den röda lampan betyder laddning och den blå lampan betyder fulladdad.

OUT+ och OUT− är kopplade till cellen, så ett projekt kan drivas från den. Om cellen blir väldigt urladdad kopplar modulen bort OUT− för att rädda den. Under en Körning laddas cellen, så dess spänning stiger.
