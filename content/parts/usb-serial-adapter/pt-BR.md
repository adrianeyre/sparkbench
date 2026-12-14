<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **adaptador USB-serial** (muitas vezes chamado de adaptador FTDI, por causa do chip de um fabricante) transforma o USB do computador numa porta serial. Ele permite enviar Programas e usar o Monitor Serial com uma placa que não tem USB próprio, como a placa estilo Pro Mini.

Ligue cruzado: o **TXD** do adaptador (o que ele envia) no RX da placa, o seu **RXD** (o que ele recebe) no TX da placa, e **GND** com GND. O VCC dele pode alimentar a placa. Uma Configuração de jumper escolhe 5 V ou 3,3 V para o VCC e os níveis dos sinais: combine com a placa, porque 5 V numa placa de 3,3 V a estraga.

Seu pino DTR vai para BAIXO quando o computador abre a porta, o que reinicia a placa, pronta para um novo Programa.
