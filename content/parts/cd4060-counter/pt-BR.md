<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **CD4060** é um contador com seu próprio clock. Acrescente dois resistores e um capacitor e ele pulsa sozinho.

Ponha um resistor de φŌ (pino 10) até um ponto de junção, um capacitor de φO (pino 9) até o mesmo ponto, e um resistor maior desse ponto até φI (pino 11). Ele pulsa a cerca de 1 ÷ (2,2 × R × C).

Cada saída pulsa com metade da velocidade da anterior. Q4 é o clock ÷ 16, e Q14 é ÷ 16.384. Assim um pulso rápido vira uma piscada lenta, ou um temporizador longo.

Nível alto em MR para o clock e zera a contagem. É um chip CMOS que funciona de 3 V a 15 V.
