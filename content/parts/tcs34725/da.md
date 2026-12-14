<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TCS34725** er en farvesensor. Bag dens lille vindue sidder fotodioder med røde, grønne og blå filtre og én uden filter (klar). Den tæller det lys, hver får, og sender de fire tal til et board over I2C, på adresse 0x29.

Den sidder på et lille print med en hvid LED ved siden af sensoren. LED'en lyser på det, du holder foran den, så farver aflæses ens i en mørk kasse; træk LED-benet lavt for at slukke den. Du kan indstille forstærkningen (1×, 4×, 16× eller 60×) og hvor længe den samler lys (2,4 ms til 614 ms). Dens INT-ben kan gå lavt, når lyset forlader et område, du har sat.

Den passer til farvesorterere, farvematchspil og lamper, der kopierer farven på et kort.
