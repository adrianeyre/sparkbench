<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Questo **sensore di velocità** è un sensore ottico a forcella con una ruota encoder a 20 fessure. Un LED a infrarossi illumina attraverso la fessura un fototransistor, e un comparatore LM393 lo trasforma in un segnale digitale pulito. Mentre la ruota gira, **OUT** va alto quando una paletta blocca la luce e basso quando una fessura la lascia passare.

La scheda ha tre pin: VCC, GND e OUT, e funziona da 4,5 V a 5,5 V. La ruota dà **20 impulsi a ogni giro**, quindi una scheda che li conta (meglio con un interrupt) calcola la velocità: impulsi in un secondo ÷ 20 × 60 dà i giri al minuto.

Va bene per misurare la velocità e la distanza delle ruote di un robot, la velocità di una ventola e per i contagiri.
