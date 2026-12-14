<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ACS712** måler strøm med Hall-effekten: Strømmen løber gennem en tyk kobberbane inde i chippen, og en sensor ved siden af måler det magnetfelt, den skaber. Banen er isoleret fra resten af chippen, så det målte kredsløb er adskilt fra printet.

Strømmen går gennem skrueterminalen, **IP+** til **IP−**. Udgangen ligger på halvdelen af forsyningen uden strøm og flytter sig 185 mV for hver ampere, op for strøm den ene vej og ned for den anden. Et board læser den på et analogt ben.

Den bruges til at måle strømme op til 5 A i overvågning af motorer og opladere.
