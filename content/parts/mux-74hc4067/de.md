<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **74HC4067** ist ein analoger Multiplexer mit sechzehn Kanälen, hier auf einer kleinen Breakout-Platine. Vier Adressleitungen, S0 bis S3, wählen einen der Kanäle C0 bis C15 und verbinden ihn mit SIG, in beide Richtungen. Ein analoger Pin kann dann sechzehn Regler, Schieber oder Sensoren nacheinander lesen.

Die Platine hat die sechzehn Kanal-Pins an einer Kante und SIG, S3, S2, S1, S0, EN, VCC und GND an der anderen. Sie läuft mit 2 bis 6 V. EN muss LOW sein, damit irgendein Kanal an ist. Jeder Schalter hat bei 5 V im eingeschalteten Zustand etwa 70 Ω.

Um Kanal 5 zu lesen, setze S0 auf HIGH, S1 auf LOW, S2 auf HIGH und S3 auf LOW (5 binär) und lies dann SIG.
