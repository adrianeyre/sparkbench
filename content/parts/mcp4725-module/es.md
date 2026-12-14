<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **MCP4725** es un convertidor digital-analógico. Una placa le envía un número de 0 a 4095 por I2C, y **OUT** da una tensión estable de 0 V hasta la alimentación en 4096 pasos. A 5 V cada paso es de unos 1,2 mV.

También puede guardar el número en su propia EEPROM. Entonces arranca con esa tensión cada vez que se alimenta, antes de que ninguna placa le haya hablado. Guardar tarda unos 25 ms.

**A0** elige entre dos direcciones: 0x62 cuando está en bajo (como lo deja el módulo) y 0x63 cuando está en HIGH. El módulo trae sus propias resistencias pull-up en SDA y SCL. Funciona de 2,7 V a 5,5 V.

Se usa para hacer tensiones fijas estables, formas de onda lentas y señales de prueba para circuitos analógicos.
