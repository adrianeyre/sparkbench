<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**MLX90614** è un termometro a infrarossi: misura la temperatura di qualsiasi cosa verso cui è puntato senza toccarla, da −70 a 380 °C, e anche la sua (quella della stanza). Guarda attraverso una finestrella in cima al suo contenitore rotondo di metallo, con un campo visivo di circa 90°, quindi avvicinati agli oggetti piccoli.

Sta su una piccola scheda (spesso con la scritta GY-906) con quattro pin: VIN, GND, SCL e SDA. Parla in I2C all'indirizzo 0x5A, usando messaggi SMBus con un byte di controllo (PEC) alla fine. Le letture sono pronte un quarto di secondo dopo l'accensione.

Va bene per termometri da fronte, per controllare una tazza o un termosifone e per trovare i punti caldi in un circuito.
