<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **módulo joystick** é uma alavanca de polegar numa placa pequena. Sob a alavanca há dois potenciômetros de 10 kΩ. Um é para esquerda e direita, em VRx. O outro é para baixo e cima, em VRy.

Com a alavanca no meio, cada saída fica na metade da alimentação, então analogRead dá cerca de 512. Empurre até o fim e a leitura vai para perto de 0 ou de 1023.

Aperte a alavanca para baixo para ligar SW a GND. SW não tem pull-up, então use INPUT_PULLUP.

Na Bancada, arraste a alavanca durante uma Execução. Solte e ela volta para o meio.
