<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **módulo MCP2515** conecta una placa a un **bus CAN**, la red que usan los coches y las máquinas. El controlador MCP2515 habla con la placa por **SPI** (SCK, SI, SO, CS e INT), y un transceptor TJA1050 maneja el par del bus, **CANH** y **CANL**, en la regleta de tornillos.

Cada mensaje tiene un identificador, y cuando dos nodos hablan a la vez gana el identificador más bajo sin que ninguno de los mensajes se estropee. Todos los demás nodos confirman un mensaje correcto, así que un nodo que está solo en el bus no recibe respuesta.

El módulo tiene un **cristal de 8 MHz** (algunos tienen 16 MHz). El programa debe indicar el mismo cristal (`MCP_8MHZ`), o la velocidad de bits sale mal y ningún otro nodo lo entiende. Todos los nodos de un bus necesitan la misma velocidad de bits. Pon un **terminador de 120 Ω** entre CANH y CANL en cada extremo del bus: el **puente J1** coloca uno, que aquí es el ajuste **Terminador de 120 Ω puesto**. Une CANH con CANH y CANL con CANL.

Necesita **5 V** para su transceptor. Va bien para el diagnóstico de coches, robots y máquinas cuyos controladores comparten un solo par de cables.
