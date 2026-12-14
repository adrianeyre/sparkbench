<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **SIM800L** é um pequeno celular 2G numa placa. Um Programa envia **comandos AT** para ele pela serial (por exemplo `AT+CMGS` para mandar uma mensagem) e ele consegue enviar e ler **mensagens de texto**, fazer **ligações** e usar **GPRS** para requisições web. Aqui as mensagens e ligações vão para o **celular simulado**, e as requisições web para a **rede de faz de conta**; nenhuma rede de verdade é usada.

A alimentação é a parte difícil. O VCC precisa de **3,4–4,4 V**, como uma célula de íon-lítio ou um conversor buck, e precisa fornecer **picos de 2 A** toda vez que transmite. O pino de 3,3 V de uma placa não aguenta, então a tensão cai e o módulo **sofre um brownout** e reinicia. **5 V estragam ele.** Coloque um capacitor grande (uns 1000 µF) entre VCC e GND para ajudar nos picos.

Os pinos RXD e TXD dele usam lógica de **2,8 V**: os pinos de uma placa de 3,3 V servem; a partir de uma placa de 5 V, baixe o TX com um divisor. Use o Estímulo **Sinal do celular** para enfraquecer o sinal; em 0 ele não encontra a rede. Serve para alarmes que mandam mensagem para você, interruptores remotos e rastreadores longe do Wi-Fi.
