<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **MAX31865** legge una sonda **PT100**: un sottile filo di platino la cui resistenza è 100 Ω a 0 °C e sale di circa 0,39 Ω per ogni grado. Il chip fa passare una piccola corrente nella sonda e la confronta con una precisa resistenza di riferimento da 430 Ω, poi manda il rapporto via SPI come numero a 15 bit. Così è preciso a una frazione di grado da −200 a 550 °C.

La scheda ha VIN, GND, 3V3 (l'uscita del suo regolatore), CLK, SDO, SDI e CS, più DRDY, che va a livello basso quando una lettura è pronta. La sonda va nel morsetto a vite verde con due, tre o quattro fili: di' alla libreria quanti. Una conversione dura circa 60 ms. Se la sonda si scollega, il registro dei guasti lo segnala.

Va bene per termometri precisi per la birra fatta in casa, la cucina, i forni e gli esperimenti scientifici.
