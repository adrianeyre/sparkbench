<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **RDM6300** lê etiquetas EM4100 de **125 kHz**, o tipo mais antigo de cartão e chaveiro usado em portas e relógios de ponto. Ele não precisa de biblioteca para começar: quando uma etiqueta chega perto da bobina de antena plana dele, ele envia o ID da etiqueta pelo **TX** a **9600 baud**, várias e várias vezes enquanto a etiqueta fica ali.

Cada mensagem tem 14 bytes: **0x02** para começar, **10 caracteres hexadecimais** (um byte de versão e o ID de 4 bytes), **2 caracteres hexadecimais** de soma de verificação (os cinco bytes combinados com XOR) e **0x03** para terminar. Ligue o TX dele ao RX da placa; o RX dele não é usado.

Ele funciona só com **5 V**. As etiquetas dele não são iguais aos cartões MIFARE de 13,56 MHz: um RC522 ou PN532 não consegue lê-las, e ele não consegue ler as deles. Use o Estímulo **Etiqueta junto ao leitor** para escolher uma etiqueta. Serve para entrada de portas, relógios de ponto e comedouros de animais que reconhecem cada etiqueta.
