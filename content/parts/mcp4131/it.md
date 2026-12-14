<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**MCP4131** è un potenziometro digitale. Ha una pista resistiva da P0A a P0B e un cursore, P0W, che ci scorre sopra, proprio come una manopola. Una scheda sposta il cursore via SPI invece che con la mano. Ci sono 129 posizioni: 0 mette il cursore su P0B e 128 su P0A, e parte a metà. Tutta la pista vale 5 kΩ, 10 kΩ, 50 kΩ o 100 kΩ, a seconda dell'impostazione Resistenza del componente.

È un chip a 8 pin. CS, SCK e SDI/SDO sono i suoi pin SPI, e VSS e VDD lo alimentano da 1,8 V a 5,5 V. Per impostare il cursore, porta CS a LOW e manda due byte: 0x00, poi la posizione. Un solo byte 0x04 lo sposta di un passo in su, e 0x08 di un passo in giù. Le estremità della pista devono restare tra VSS e VDD.

Usalo quando deve essere un programma a girare la manopola: un controllo del volume, il contrasto di uno schermo o il guadagno di un amplificatore.
