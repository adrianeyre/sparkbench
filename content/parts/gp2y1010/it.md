<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **GP2Y1010** è un economico sensore ottico di polvere in una scatola nera con un foro che la attraversa. Dentro, un LED a infrarossi illumina il foro e un sensore di luce messo di sbieco cattura la luce che la polvere sparge verso di lui: più polvere c'è, più alta è la tensione Vo.

Il LED va fatto lampeggiare: porta LED a livello basso, aspetta 0,28 ms, leggi Vo con analogRead, poi riporta LED a livello alto, circa ogni 10 ms. Vo è circa 0,9 V in aria pulita e sale di circa 0,5 V per ogni 0,1 mg/m³ di polvere. Ha bisogno di una resistenza da 150 Ω e di un condensatore da 220 µF sull'alimentazione del LED (V-LED), che le solite schede adattatrici hanno già.

Va bene per allarmi della polvere e per comandare i purificatori d'aria.
