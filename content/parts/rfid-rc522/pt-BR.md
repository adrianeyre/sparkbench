<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **leitor RFID RC522** lê cartões e chaveiros segurados a poucos centímetros, por rádio a 13,56 MHz. O laço de cobre em volta da placa é sua antena. Cada cartão tem um ID único, seu UID, que uma placa lê por SPI para distinguir um cartão de outro.

Os cartões são MIFARE Classic 1K: além do UID, cada um guarda 1 KB de memória em 64 blocos de 16 bytes. Um Programa pode ler e escrever nos blocos depois de fornecer a chave certa, então um cartão pode carregar um nome, um saldo ou uma contagem. O bloco 0 guarda o UID e não pode ser alterado.

No simulador, o Estímulo **Tag no leitor** aproxima do leitor o cartão, o chaveiro, um cartão desconhecido ou nada. Cada um tem seu próprio UID, e o que um Programa escreve num cartão fica nele pelo resto da Execução.

Funciona só com 3,3 V: 5 V no seu pino 3.3V o danifica. O pino SDA dele é a seleção de chip do SPI.

Serve para fechaduras de porta, registro de entrada e tudo que abre para o cartão certo.
