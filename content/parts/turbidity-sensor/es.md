<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **sensor de turbidez** indica lo turbia que está el agua. Dentro de su sonda transparente, un LED infrarrojo ilumina a través de un hueco un fototransistor: el barro y las partículas del agua tapan la luz, así que pasa menos.

Sus tres pines son OUT, VCC (5 V) y GND. OUT da unos 4,2 V en agua limpia (0 NTU) y baja hasta unos 2,6 V a 3000 NTU, siguiendo la curva NTU = −1120,4 V² + 5742,3 V − 4352,9. Conecta OUT a un pin analógico. Con una alimentación más baja, los voltajes bajan en proporción.

Ajusta la **Turbidez del agua** en NTU durante una ejecución: el agua de aclarado del lavavajillas y los estanques embarrados dan de cientos a miles.
