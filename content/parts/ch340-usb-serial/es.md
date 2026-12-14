<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **módulo USB-serie CH340** une los pines serie de una placa al ordenador. Conéctalo al USB, y el Monitor Serie muestra lo que envía la placa.

Cruza las líneas. El TXD del módulo va al RX de la placa, y su RXD va al TX de la placa. Une también las tierras.

Fija la velocidad en baudios en sus ajustes para que coincida con el programa. Si no coinciden, el texto sale como basura.

Un puente elige lógica de 5 V o de 3,3 V. Los pines 5V y 3V3 también pueden alimentar un circuito pequeño desde el USB.
