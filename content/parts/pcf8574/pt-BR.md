<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **PCF8574** dá a uma placa mais oito pinos, **P0** a **P7**, por I2C. A placa escreve um byte para ajustar os oito de uma vez e lê um byte para ver todos.

Um pino em 0 puxa forte para o terra, então pode drenar a corrente de um LED ligado a partir da alimentação. Um pino em 1 é apenas um pull-up fraco, então um botão para o terra pode puxá-lo para baixo, e a placa o lê como entrada. Por isso todo pino começa em 1 e por isso os LEDs nele acendem quando o pino está em 0.

**A0**, **A1** e **A2** definem seu endereço de 0x20 a 0x27, então oito podem dividir um barramento. **INT** vai a nível baixo quando uma entrada muda, até a placa ler os pinos. Funciona de 2,5 V a 6 V.

É o chip na placa traseira da maioria dos LCDs de caracteres, e é usado para botões, LEDs e teclados extras.
