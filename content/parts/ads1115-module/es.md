<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **ADS1115** es un convertidor analógico-digital con resultados de 16 bits. Mide cualquiera de sus cuatro entradas, de **A0** a **A3**, respecto a masa, o una entrada respecto a otra, y envía el resultado a una placa por I2C.

Un ajuste de ganancia elige el fondo de escala, desde ±6,144 V hasta ±0,256 V, para medir con detalle tensiones pequeñas. Una entrada nunca puede superar la alimentación ni bajar de masa, sea cual sea la ganancia. Convierte de 8 a 860 veces por segundo: cuanto más lento va, menos ruido hay.

**ADDR** fija su dirección: al aire o a GND da 0x48, a VDD da 0x49, a SDA da 0x4A y a SCL da 0x4B. **ALRT** puede avisar cuando una lectura está lista o se pasa de un límite. El módulo trae sus propias resistencias pull-up en SDA y SCL. Funciona de 2 V a 5,5 V.

Se usa para lecturas precisas de sensores, baterías y puentes, y para dar entradas analógicas a placas que no las tienen.
