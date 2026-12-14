<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **24LC256** é uma EEPROM: guarda 32 KB de dados, 32.768 bytes, mesmo sem energia. Uma placa escreve e lê nela por I2C, usando um endereço de dois bytes para cada byte.

Ela escreve em páginas de 64 bytes. Uma escrita que passa do fim de uma página volta para o início da mesma página. Depois de cada escrita, o chip fica ocupado por até 5 ms e não responde no barramento, então o programa precisa esperar ou perguntar de novo.

**A0**, **A1** e **A2** definem seu endereço de 0x50 a 0x57. Enquanto **WP** está em HIGH, ela ignora escritas. Funciona de 2,5 V a 5,5 V, e cada byte pode ser escrito cerca de um milhão de vezes.

É usada para guardar configurações, recordes e leituras registradas durante uma queda de energia.
