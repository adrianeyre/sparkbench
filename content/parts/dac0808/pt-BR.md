<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **DAC0808** é um conversor digital-analógico (DAC) de 8 bits. Ele lê um número de 0 a 255 nos seus pinos A1 a A8, onde A1 é o bit mais significativo. Seu pino IOUT então puxa essa quantidade de 256 avos da corrente de referência. A corrente de referência é a que entra em VREF(+) por um resistor, como 10 kΩ a partir de 5 V para 0,5 mA.

É um chip de 16 pinos. VCC recebe +5 V, e **VEE** precisa de uma alimentação negativa, como −9 V. Isso permite que IOUT funcione em 0 V. IOUT dá uma corrente, não uma tensão, então normalmente alimenta a entrada − de um amplificador operacional. Um resistor da saída do amplificador de volta para essa entrada transforma a corrente numa tensão: 0,5 mA através de 5 kΩ dá 2,5 V.

Uma placa pode escrever um número nos seus oito pinos e obter uma tensão estável. Mude o número rapidamente e ele faz rampas, triângulos e ondas senoidais.
