<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Esta **tela sensível ao toque colorida** tem 2,4 polegadas, com 240 por 320 pixels. A tela fala por SPI, como a TFT menor.

Em cima fica um painel de toque transparente com seu próprio chip, o XPT2046, em pinos próprios: T_CLK, T_CS, T_DIN, T_DO e T_IRQ. Quando você aperta, o chip mede onde. T_IRQ vai a nível baixo enquanto está pressionado. No Sparkbench, clique na tela durante uma Execução para tocá-la.

É usada para botões, gráficos e painéis em cores.
