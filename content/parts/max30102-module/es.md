<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **MAX30102** proyecta luz roja e infrarroja en la yema de un dedo y mide cuánta vuelve. Cada latido empuja un poco más de sangre al dedo, que absorbe un poco más de luz, así que la lectura baja al ritmo de tu pulso.

Habla con una placa por I2C en la dirección 0x57 y guarda sus lecturas en una cola de 32 muestras. Un programa encuentra el latido en las lecturas infrarrojas y compara el rojo con el infrarrojo para estimar la SpO₂, cuánto oxígeno lleva la sangre.

Se usa en pulsioxímetros, pulsómetros y aparatos de fitness. Un dedo simulado nunca sustituye a un aparato médico real.
