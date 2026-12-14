<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **TP4056-modul** oplader én Li-ion-celle fra 5 V. Forbind 5 V til IN+ og IN− og cellen til B+ og B−.

Først lader det med en jævn strøm, der bestemmes af programmeringsmodstanden. Når cellen når 4,2 V, holder det 4,2 V, og strømmen falder langsomt. Når strømmen er lille, stopper det. Det røde lys betyder, at det lader, og det blå lys betyder fuld.

OUT+ og OUT− er forbundet til cellen, så et projekt kan køre fra den. Hvis cellen bliver meget flad, kobler modulet OUT− fra for at skåne den. Under en kørsel lades cellen op, så dens spænding stiger.
