<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **fita de LED APA102** é uma fileira de LEDs coloridos, cada um com o seu próprio chip minúsculo. Ao contrário de uma fita estilo WS2812B, ela tem dois fios de entrada: **CI**, um relógio, e **DI**, os dados. Isso a torna SPI: cada bit é lido quando o relógio bate, então o tempo não precisa ser exato e os LEDs podem ser atualizados muito rápido.

Um quadro começa com 32 bits zero. Depois cada LED recebe 32 bits: um brilho de 0 a 31, e então azul, verde e vermelho. O primeiro LED fica com o primeiro quadro e passa o resto adiante.

Fitas longas puxam muita corrente, então dê a elas a sua própria fonte de 5 V e ligue o terra dela ao da placa.

É usada para efeitos de luz rápidos e displays de persistência da visão.
