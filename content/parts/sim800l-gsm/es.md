<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **SIM800L** es un pequeño teléfono móvil 2G en una placa. Un programa le envía **comandos AT** por el puerto serie (por ejemplo `AT+CMGS` para enviar un SMS) y puede enviar y leer **SMS**, hacer **llamadas** y usar **GPRS** para peticiones web. Aquí los SMS y las llamadas van al **móvil simulado**, y las peticiones web a la **red simulada**; nunca se usa una red real.

La alimentación es lo difícil. VCC necesita **3,4–4,4 V**, como una celda de ion de litio o un convertidor reductor, y debe dar **picos de 2 A** cada vez que transmite. El pin de 3,3 V de una placa no puede, así que la tensión baja y el módulo **se queda sin fuerza** y se reinicia. **5 V lo dañan.** Pon un condensador grande (unos 1000 µF) entre VCC y GND para ayudar con los picos.

Sus RXD y TXD usan lógica de **2,8 V**: los pines de una placa de 3,3 V le van bien; desde una placa de 5 V, baja TX con un divisor. Usa el estímulo **Cobertura móvil** para debilitar la señal; en 0 no encuentra la red. Va bien para alarmas que te envían un SMS, interruptores a distancia y localizadores lejos del Wi-Fi.
