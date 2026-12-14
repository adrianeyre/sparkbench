<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **módulo MAX485** convierte el puerto serie de una placa en **RS-485**: un solo par de cables trenzados, A y B, que puede llevar bytes a cientos de metros y a muchas placas. Es semidúplex, así que solo un módulo puede hablar a la vez. Pon **DE** (activar el emisor) en HIGH para hablar y pon **RE** en LOW para escuchar; casi todo el mundo une DE y RE a un solo pin de la placa, en HIGH mientras envía y en LOW el resto del tiempo. Espera a que salgan los bytes (`Serial.flush()`) antes de bajar DE, o se pierde el final del mensaje.

**DI** recibe el TX de la placa y **RO** pasa lo que oye al RX de la placa. Une la **A** de cada módulo con A y la **B** con B: si se cruzan, no pasa nada. Un bus largo necesita un **terminador de 120 Ω** entre A y B en cada extremo. El módulo trae uno puesto; desactiva **Terminador de 120 Ω puesto** en cualquier módulo que esté en medio de un bus.

Funciona con **5 V**; su DI lee sin problema el TX de una placa de 3,3 V. Va bien para enlaces serie largos entre placas, sensores Modbus y máquinas de fábricas e invernaderos.
