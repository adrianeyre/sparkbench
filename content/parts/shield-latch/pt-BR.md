<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **74HC595** é um registrador de deslocamento com trava: um chip de 16 pinos que transforma três pinos em oito saídas. Você envia um byte para ele, um bit de cada vez. Cada borda de subida no pino de relógio (SRCLK) empurra o pino de dados (SER) para dentro, e uma borda de subida no pino de trava (RCLK) copia os oito bits para as saídas QA a QH de uma vez.

A habilitação de saída (OE) precisa estar em BAIXO para as saídas funcionarem. QH' passa os bits adiante para um segundo 595, então dá para encadeá-los.

No shield de motores, ele guarda os oito bits de direção dos quatro motores, ajustados pela biblioteca `AFMotor` nos pinos 8, 4 e 12.
