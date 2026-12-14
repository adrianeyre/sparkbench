<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **DFPlayer Mini** é um minúsculo player de MP3. Ele toca faixas numeradas de um cartão microSD e tem um amplificador de 3 W embutido, então um pequeno alto-falante liga direto em SPK_1 e SPK_2. Uma placa o controla por serial a 9600 baud, com comandos de 10 bytes como "tocar faixa 3" ou "volume 20". O player responde, por exemplo quando uma faixa termina. BUSY fica em LOW enquanto uma faixa toca.

Aqui, o cartão guarda as músicas do app como faixas 1, 2, 3 e assim por diante, e elas tocam como notas de onda quadrada pelo alto-falante. Desmarque **Cartão microSD inserido** em suas Configurações para ver o que um Programa faz quando o cartão está ausente. IO_1 e IO_2 pulam para a faixa anterior e a seguinte quando você os liga rapidamente a GND.

Funciona de 3,2 V a 5 V. Com uma placa de 5 V, coloque um resistor de 1 kΩ na linha do TX da placa ao RX do player. Sem ele, o player pode captar ruído da placa, que você ouve como chiado.
