<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **DS3231** é um relógio de tempo real preciso. Como o DS1307, guarda a data e a hora e informa a uma placa por I2C no endereço 0x68, e uma pilha de botão CR2032 o mantém contando com a energia desligada. Seu cristal fica dentro do chip e é mantido preciso conforme a temperatura muda, então ele atrasa ou adianta só um minuto por ano, mais ou menos.

Também tem um termômetro, lido em quartos de grau, e dois alarmes. Quando chega a hora de um alarme, seu pino INT/SQW fica em LOW até o Programa limpá-lo, o que pode acordar uma placa ou acionar um buzzer. Configurado de outro jeito, o mesmo pino dá uma onda quadrada. O pino 32K dá um sinal estável de 32,768 kHz.

Funciona com 3,3 V ou 5 V. Sem a pilha, esquece a hora numa queda de energia e avisa: `lostPower()` é verdadeiro até um Programa acertar a hora de novo.

Serve para relógios precisos, despertadores e registradores que marcam cada leitura com a hora.
