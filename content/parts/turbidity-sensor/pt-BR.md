<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Um **sensor de turbidez** diz o quão turva a água está. Dentro da sua sonda transparente, um LED infravermelho brilha através de um vão até um fototransistor: barro e partículas na água bloqueiam a luz, então menos luz atravessa.

Seus três Pinos são OUT, VCC (5 V) e GND. OUT fica em cerca de 4,2 V em água limpa (0 NTU) e cai para cerca de 2,6 V em 3000 NTU, seguindo a curva NTU = −1120,4 V² + 5742,3 V − 4352,9. Ligue OUT a um Pino analógico. Com uma alimentação menor, as tensões diminuem junto.

Ajuste a **Turvação (turbidez)** em NTU durante uma Execução: a água de enxágue de uma lava-louças e lagos barrentos leem de centenas a milhares.
