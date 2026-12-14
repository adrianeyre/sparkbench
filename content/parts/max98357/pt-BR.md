<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **MAX98357** é um pequeno amplificador classe D com entrada I2S. Uma placa envia o som para ele como números, amostra por amostra, por três fios: o relógio dos bits (**BCLK**), o relógio esquerda-direita (**LRC**, também chamado de seleção de palavra) e os dados (**DIN**). O chip transforma os números de volta em som e aciona um alto-falante de 4 a 8 Ω com até 3 W, sem outras peças e sem fiação analógica que possa captar zumbido.

Fica numa pequena placa com uma fileira de sete pinos (LRC, BCLK, DIN, GAIN, SD, GND e Vin) e um borne de parafuso de duas vias para o alto-falante. Ela funciona com 2,5 a 5,5 V. **SD** escolhe o que ele toca pela sua tensão: solto, a média dos canais esquerdo e direito; ligado a Vin, o esquerdo; por um resistor, o direito; ligado a GND, ele desliga. **GAIN** define o volume: solto é 9 dB, em GND 12 dB, em Vin 6 dB, e por 100 kΩ até GND ou Vin, 15 dB ou 3 dB.

Serve para projetos com ESP32 que falam ou tocam som: alarmes, efeitos sonoros, fala e rádio pela internet. BCLK e LRC não podem ser trocados, e DIN vai no pino pelo qual a placa envia.
