<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **MCP4725** é um conversor digital-analógico. Uma placa envia a ele um número de 0 a 4095 por I2C, e **OUT** entrega uma tensão estável de 0 V até a tensão de alimentação em 4096 passos. Com 5 V, cada passo é de cerca de 1,2 mV.

Ele também pode guardar o número na própria EEPROM. Assim, começa com essa tensão toda vez que é ligado, antes de qualquer placa falar com ele. Guardar leva cerca de 25 ms.

**A0** escolhe entre dois endereços: 0x62 quando está em nível baixo (como o módulo o deixa) e 0x63 quando está em HIGH. O módulo tem seus próprios pull-ups em SDA e SCL. Funciona de 2,7 V a 5,5 V.

É usado para fazer tensões fixas estáveis, formas de onda lentas e sinais de teste para circuitos analógicos.
