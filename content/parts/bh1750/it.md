<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **BH1750** è un misuratore di luce su un chip. Misura quanto è forte la luce in lux, da 1 lux in una stanza buia fino a 65535 lux sotto il sole, e manda il numero a una scheda via I2C. In modalità ad alta risoluzione legge a passi di 1 lux (o 0,5 lux nella modalità più fine); la modalità a bassa risoluzione, più veloce, legge a passi di 4 lux.

Sta su una piccola scheda blu con un connettore a cinque pin: VCC, GND, SCL, SDA e ADDR. Il minuscolo sensore nero è vicino al bordo opposto. Lascia ADDR scollegato o basso e risponde all'indirizzo 0x23; porta ADDR a livello alto e risponde a 0x5C, così due sensori possono condividere un solo bus.

Va bene per lampade automatiche, schermi che si abbassano al buio e registratori per piante o meteo che hanno bisogno di veri lux, non solo di «chiaro» o «scuro».
