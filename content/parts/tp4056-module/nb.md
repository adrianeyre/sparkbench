<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **TP4056-modul** lader én Li-ion-celle fra 5 V. Koble 5 V til IN+ og IN−, og cellen til B+ og B−.

Først lader den med en jevn strøm, bestemt av programmotstanden. Når cellen når 4,2 V, holder den 4,2 V, og strømmen faller sakte. Når strømmen er liten, stopper den. Det røde lyset betyr at den lader, og det blå lyset betyr at den er full.

OUT+ og OUT− er koblet til cellen, så et prosjekt kan gå på den. Hvis cellen blir svært tom, kobler modulen fra OUT− for å redde den. Under en kjøring lades cellen, så spenningen stiger.
