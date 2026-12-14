<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **lector óptico de huellas dactilares** fotografía un dedo a través de un prisma de cristal y convierte sus surcos en una plantilla que puede comparar. Guarda hasta 127 plantillas en su propia memoria y habla con una placa por serie a 57600 baudios, en los paquetes que envía la biblioteca Adafruit Fingerprint.

Sus cables son V+ (3,6–6 V), TX, RX, GND, WAKEUP y 3.3VT. Cruza las líneas serie: el TX de la placa al RX del lector, y el TX del lector al RX de la placa. WAKEUP pasa a alto mientras hay un dedo sobre el cristal. En este simulador su memoria empieza con dos dedos registrados: A como #1 y B como #2.

Elige el **Dedo sobre el cristal** durante una ejecución: ningún dedo, A, B o C, un desconocido hasta que un Programa lo registra leyéndolo dos veces y guardando el modelo.
