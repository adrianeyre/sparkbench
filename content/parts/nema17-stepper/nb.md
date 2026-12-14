<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**NEMA 17 steppermotor** er en kraftig bipolar stepper, av typen som flytter aksene på 3D-skrivere. Den tar 200 steg per omdreining, 1,8° hver, og holder posisjonen fast når den står stille.

Den har to spoler, A og B, med to ledninger hver. En driver som A4988 sender strøm gjennom hver spole én vei og så den andre. Bytter du endene på én spole, snurrer den den andre veien; blander du ledninger fra ulike spoler, rykker den.

Den brukes overalt hvor noe må flyttes en nøyaktig avstand: skrivere, plottere, kameraskinner og robotarmer.
