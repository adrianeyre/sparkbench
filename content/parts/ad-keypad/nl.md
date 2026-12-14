<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **AD-toetsenbord** zet 5 knoppen op één analoge pin. Achter de knoppen zit een keten van weerstanden, zodat elke knop OUT omlaag trekt naar zijn eigen spanning.

Als er geen knop is ingedrukt, staat OUT op de voedingsspanning en geeft analogRead 1023. Knop 1 trekt hem helemaal omlaag naar ongeveer 0. De andere knoppen geven ongeveer 145, 330, 505 en 740. Het programma leest OUT en kijkt in welk bereik de waarde valt.

Als twee knoppen tegelijk zijn ingedrukt, wint de knop die het dichtst bij het begin van de keten zit.

Op de werkbank druk je tijdens het draaien op een knop om hem ingedrukt te houden.
