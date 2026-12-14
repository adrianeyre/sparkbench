<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **barra de sensores de linha de 5 canais** é uma placa com cinco sensores reflexivos em fila ao longo da borda da frente, todos olhando para baixo. Cada um joga luz infravermelha no chão e mede quanta volta, então um robô percebe onde há uma linha escura debaixo dele: à esquerda, no meio ou à direita.

Cada canal tem duas saídas. A saída analógica (A1 a A5) é uma tensão que sobe sobre uma superfície escura e cai sobre uma clara. A saída digital (D1 a D5) vem de um comparador: vai a nível alto sobre uma linha escura e a baixo sobre um piso claro, e o pequeno LED do canal acende enquanto ele vê uma superfície clara. O trimmer azul define a sensibilidade: gire para cima e mais superfícies contam como escuras. Alimente com 3,3 V ou 5 V; as saídas oscilam até a tensão de alimentação.

É usada em robôs seguidores de linha: leia as cinco saídas digitais para guiar na direção da linha, ou as saídas analógicas para achar o meio dela com mais exatidão.
