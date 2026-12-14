<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **23LC1024** é um chip de memória: 1 Mbit de RAM estática, que são 131072 bytes. Uma placa guarda bytes nele e os lê de volta por SPI. Como toda RAM, ele esquece tudo quando a energia é desligada.

É um chip de 8 pinos que funciona com 2,5 V a 5,5 V. CS, SCK, SI e SO são os seus pinos SPI. **HOLD** precisa ficar ligado em ALTO, senão o chip pausa e ignora o relógio. Para gravar, puxe CS para BAIXO e envie 0x02, um endereço de três bytes e depois os dados. Para ler, envie 0x03 e o endereço, e continue dando pulsos de relógio para receber os bytes de volta. No seu modo sequencial de sempre, o endereço sobe sozinho, então um bloco longo de bytes vai numa só mensagem.

Ele dá a uma placa pequena muito mais memória do que ela tem por dentro, para amostras de som, imagens de tela ou um registro de leituras.
