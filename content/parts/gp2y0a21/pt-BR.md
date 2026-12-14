<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **GP2Y0A21** é um sensor de distância por infravermelho. Uma janela emite um feixe infravermelho; a outra vê onde o ponto refletido cai, e o ângulo diz a que distância está o objeto. Ele transforma isso numa tensão em Vo: cerca de 0,4 V a 80 cm, subindo para cerca de 2,3 V a 10 cm e chegando ao pico de cerca de 3,1 V a 7 cm.

A curva não é uma reta: a tensão segue mais ou menos o inverso da distância, então uma placa a converte de volta em centímetros com uma fórmula ou uma tabela. Sua faixa de medição é de 10 a 80 cm. Mais perto que cerca de 7 cm a tensão cai de novo, então um objeto muito próximo parece estar mais longe. Mantenha as coisas fora dessa faixa, ou monte o sensor um pouco recuado da borda do seu robô.

Tem três pinos, Vo, GND e VCC, e funciona com cerca de 5 V. Leia Vo com analogRead. Serve para detectar obstáculos em robôs, seguir paredes e torneiras automáticas.
