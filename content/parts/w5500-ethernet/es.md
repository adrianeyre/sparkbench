<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **módulo W5500** da a una placa **Ethernet** por cable. El chip W5500 hace él solo el trabajo de red difícil; la placa habla con él por **SPI** (SCK, MOSI, MISO y la selección de chip **SCS**), así que cada módulo del bus necesita su propio pin CS. Aquí su cable lo une a la **red simulada**, donde un programa puede pedir una dirección y enviar peticiones web que nunca salen de tu navegador.

El chip funciona con **3,3 V**: aliméntalo desde el pin **3.3V**, o desde **5V**, que su propio regulador baja. Nunca pongas 5 V en el pin 3.3V. Sus pines de señal aceptan bien una placa de 5 V. Consume unos 100 mA, más que muchas piezas.

Usa el estímulo **Cable Ethernet conectado** para desenchufar el cable: el enlace se cae y las peticiones fallan. Va bien para estaciones meteorológicas, registradores de datos y controladores domésticos conectados a un router.
