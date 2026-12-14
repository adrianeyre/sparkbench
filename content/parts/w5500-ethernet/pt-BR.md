<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **módulo W5500** dá a uma placa **Ethernet** com cabo. O chip W5500 faz sozinho o trabalho difícil de rede; a placa conversa com ele por **SPI** (SCK, MOSI, MISO e a seleção do chip **SCS**), então cada módulo no barramento precisa do seu próprio pino CS. Aqui o cabo dele o liga à **rede de faz de conta**, onde um Programa pode pedir um endereço e enviar requisições web que nunca saem do seu navegador.

O chip funciona com **3,3 V**: alimente-o pelo pino **3.3V**, ou pelo **5V**, que o próprio regulador dele abaixa. Nunca coloque 5 V no pino 3.3V. Os pinos de sinal dele aceitam bem uma placa de 5 V. Ele consome uns 100 mA, mais que muitas peças.

Use o Estímulo **Cabo Ethernet conectado** para tirar o cabo: a conexão cai e as requisições falham. Serve para estações meteorológicas, registradores de dados e controladores domésticos ligados a um roteador.
