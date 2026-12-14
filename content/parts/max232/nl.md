<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **MAX232** is een chip waarmee een board kan praten met een oude seriële RS-232-poort. De seriële lijn van een board is 0 V en 5 V. Een RS-232-lijn zwaait van ongeveer −8 V tot +8 V, en hij staat op zijn kop: in rust is hij −8 V.

De chip maakt die hoge spanningen uit 5 V. Hij gebruikt vier condensatoren van 1 µF als ladingspomp. Zet ze op C1+ en C1−, C2+ en C2−, V+ en V−.

T1IN krijgt de TX van het board, en T1OUT stuurt hem naar buiten als RS-232. R1IN krijgt een RS-232-lijn, en R1OUT geeft hem aan de RX van het board.

Twee MAX232-chips rug aan rug laten twee boards over een lange kabel met elkaar praten.
