<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **módulo LoRa** é um rádio de longo alcance. Ele usa um chip como o SX1278 ou o RFM95 e espalha cada pacote por uma faixa larga em "chirps" que sobem, para que até um sinal minúsculo possa ser ouvido: alguns quilômetros em campo aberto, com uma bateria que dura meses. Em troca, ele é lento e envia só algumas centenas de bytes por segundo.

A placa tem oito Pinos: GND, 3.3V, MISO, MOSI, SCK e NSS para SPI, RST para reiniciá-lo, e DIO0, que vai para ALTO quando um pacote foi enviado ou chegou. Ele funciona só com 3,3 V. O rádio fica debaixo da tampa de blindagem de metal, e a molinha enrolada é a sua antena.

Dois módulos LoRa só se ouvem quando combinam quatro coisas: a frequência (como 433 MHz), o fator de espalhamento (7 a 12: mais alto é mais lento, mas vai mais longe), a largura de banda (como 125 kHz) e a palavra de sincronia (0x12, a não ser que os dois Programas a mudem). A biblioteca `LoRa` em C e o módulo `lora` em Python as ajustam. Serve para estações meteorológicas, sensores no campo e sinalizadores.
