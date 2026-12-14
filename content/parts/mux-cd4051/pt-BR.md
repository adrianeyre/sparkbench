<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **CD4051** é um multiplexador analógico: uma chave rotativa eletrônica com oito posições. Três linhas de endereço, A, B e C, escolhem um dos canais de 0 a 7 e o ligam a COM. Os sinais passam nos dois sentidos, então ele pode dividir um pino analógico entre oito botões ou sensores, ou enviar um sinal para um de oito destinos.

É um chip de 16 pinos que funciona de 3 a 18 V entre VDD e VSS. INH em nível alto desliga todas as chaves. VEE é a menor tensão que um sinal pode atingir; ligue-o a VSS para sinais entre 0 V e VDD. Cada chave tem cerca de cem ohms quando ligada, então serve para tensões e pequenas correntes, não para motores ou lâmpadas fortes.

Para ler um canal, ponha A, B e C no número dele em binário, espere um instante pela chave e depois leia COM.
