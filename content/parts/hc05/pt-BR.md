<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **HC-05** é um módulo serial Bluetooth. O texto que uma placa envia ao pino RXD sai pelo pino TXD do módulo com o qual está pareado, e vice-versa, a 9600 baud. Para a placa, é só uma porta serial.

Dois HC-05 pareiam quando têm o mesmo nome de par e um é master e o outro é slave. Ative **Celular simulado** nas Configurações de um slave e ele pareia com um celular de mentira. Você pode ler e digitar o texto desse celular no monitor de rede. O pino STATE fica HIGH enquanto está pareado.

Mantenha EN em HIGH ao ligar e ele começa em modo de comandos AT a 38400 baud. Então responde a comandos como `AT`, `AT+NAME?` e `AT+ROLE=1`, que mudam seu nome e sua função. A placa aceita de 3,6 V a 6 V em VCC, mas RXD é uma entrada de 3,3 V. Com uma placa de 5 V, ligue RXD por um divisor (1 kΩ e 2 kΩ).
