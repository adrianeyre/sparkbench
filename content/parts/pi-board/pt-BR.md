<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **computador de placa única estilo Pi** é um computador pequeno, mas completo, construído em torno do chip BCM2711. Aqui ele roda um programa Python depois de uma breve inicialização.

Fica ao lado da protoboard. Seus pinos de conexão trabalham com 3,3 V e usam numeração BCM, então GPIO 17 é LED(17) no código. Tem também uma entrada USB que você pode ligar à de outra placa.

Use para rodar Python que aciona LEDs, botões e motores com a biblioteca gpiozero, e para conversar com uma placa de microcontrolador por USB usando comunicação serial.
