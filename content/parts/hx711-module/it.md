<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**HX711** è un amplificatore e convertitore fatto per le celle di carico. L'uscita di una cella di carico è minuscola, circa un millesimo della sua alimentazione a pieno carico, quindi l'HX711 la amplifica 128 volte e la trasforma in un numero a 24 bit.

Parla con una scheda su due fili suoi, non I2C: la scheda dà impulsi su **SCK** e legge ogni bit su **DT**. Il canale A (A+ e A−) legge con un guadagno di 128 o 64, il canale B (B+ e B−) con 32. Fa 10 letture al secondo. **E+** e **E−** alimentano il ponte della cella di carico.

È il cuore delle bilance da cucina, delle pesa-valigie e delle bilance per alveari.
