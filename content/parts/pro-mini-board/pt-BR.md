<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uma **placa estilo Pro Mini** é uma placa minúscula feita em torno do ATmega328P, o mesmo chip da placa estilo Uno, mas sem conector USB e sem chip USB-serial. Isso a deixa pequena e barata para montagens em que a placa fica lá dentro.

Para enviar um Programa ou usar o Monitor Serial, ligue um **adaptador USB-serial** à sua fileira de programação de seis pinos: o TXD do adaptador no RXI da placa, o RXD dele no TXO da placa, e GND com GND. Sem um adaptador, o texto Serial da placa não vai para lugar nenhum.

Alimente com 5 V ou 3,3 V estáveis em VCC, ou com 6–12 V em RAW, pelo seu próprio regulador. Sua Configuração escolhe 5 V ou 3,3 V. Mais de 5,5 V em VCC, mais de 12 V em RAW, ou alimentação ao contrário a estragam.
