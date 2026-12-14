<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **GUVA-S12SD** é um sensor de luz ultravioleta. Seu fotodiodo é feito de nitreto de gálio, que só responde à luz UV-A e UV-B (cerca de 240 a 370 nm), então lâmpadas comuns e a luz visível do sol não o enganam. Um amplificador operacional na placa transforma a sua corrente minúscula numa tensão.

A placa tem três pinos: GND, VCC e OUT. Ela funciona de 2,5 V a 5 V. OUT dá cerca de **0,1 V para cada ponto do índice UV**, então uma leitura de 0,5 V significa índice UV 5. Uma placa o lê com `analogRead`; não há biblioteca para aprender.

Serve para medidores de índice UV, lembretes de protetor solar e estações meteorológicas.
