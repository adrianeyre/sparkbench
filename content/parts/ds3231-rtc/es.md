<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **DS3231** es un reloj de tiempo real preciso. Como el DS1307, guarda la fecha y la hora y se las dice a una placa por I2C en la dirección 0x68, y una pila de botón CR2032 lo mantiene contando con la corriente apagada. Su cristal está dentro del chip y se mantiene preciso aunque cambie la temperatura, así que se desvía solo un minuto o así al año.

También tiene un termómetro, que lee en cuartos de grado, y dos alarmas. Cuando llega la hora de una alarma, su Pin INT/SQW se pone en LOW hasta que el Programa la borra, y eso puede despertar una placa o activar un zumbador. Configurado al revés, el mismo Pin da una onda cuadrada. El Pin 32K da unos 32,768 kHz constantes.

Funciona a 3,3 V o a 5 V. Sin su pila olvida la hora en un corte de corriente y lo dice: `lostPower()` es true hasta que un Programa vuelve a ajustar la hora.

Sirve para relojes precisos, despertadores y registradores que ponen la hora a cada lectura.
