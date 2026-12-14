<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **MAX30102** joga luz vermelha e infravermelha na ponta de um dedo e mede quanta volta. Cada batimento empurra um pouco mais de sangue para o dedo, que absorve um pouco mais de luz, então a leitura cai no ritmo do seu pulso.

Conversa com uma placa por I2C no endereço 0x57 e guarda suas leituras numa fila de 32 amostras. Um programa acha o batimento nas leituras de infravermelho e compara o vermelho com o infravermelho para estimar a SpO₂, quanto oxigênio o sangue carrega.

É usado em oxímetros de pulso, monitores de frequência cardíaca e aparelhos de fitness. Um dedo simulado nunca substitui um aparelho médico de verdade.
