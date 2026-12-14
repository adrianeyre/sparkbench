<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **MCP23017** adiciona dezesseis pinos por I2C, em duas portas de oito: **GPA0**–**GPA7** e **GPB0**–**GPB7**. Cada pino pode ser entrada ou saída, e cada entrada pode ativar um pull-up fraco, então um botão para o terra não precisa de mais nada.

As saídas acionam nos dois sentidos e podem acender um LED de qualquer lado. **INTA** e **INTB** avisam a placa quando uma entrada muda e lembram qual pino mudou e como a porta estava naquele momento.

**A0**, **A1** e **A2** definem seu endereço de 0x20 a 0x27. **RESET** precisa ficar em HIGH, ou o chip permanece em reset e não responde nada. Funciona de 1,8 V a 5,5 V.

É usado em grandes painéis de botões, fileiras de LEDs e tudo que precisa de mais pinos do que uma placa tem.
