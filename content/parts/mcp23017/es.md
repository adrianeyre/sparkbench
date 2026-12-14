<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **MCP23017** añade dieciséis pines por I2C, en dos puertos de ocho: **GPA0**–**GPA7** y **GPB0**–**GPB7**. Cada pin puede ser entrada o salida, y cada entrada puede activar un pull-up débil, así que un botón a masa no necesita nada más.

Las salidas actúan en ambos sentidos y pueden encender un LED desde cualquier lado. **INTA** e **INTB** avisan a la placa cuando cambia una entrada, y recuerdan qué pin cambió y cómo estaba el puerto en ese momento.

**A0**, **A1** y **A2** fijan su dirección de 0x20 a 0x27. **RESET** debe mantenerse en HIGH, o el chip se queda en reinicio y no responde a nada. Funciona de 1,8 V a 5,5 V.

Se usa para grandes paneles de botones, filas de LED y todo lo que necesite más pines de los que tiene una placa.
