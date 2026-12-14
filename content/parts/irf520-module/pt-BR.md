<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **módulo IRF520** é um MOSFET numa placa pequena. Ele chaveia um motor, uma lâmpada ou uma fita de LED.

Ligue SIG a um pino da placa e GND a GND. Ligue sua fonte a VIN e GND, e a carga a V+ e V−.

O IRF520 precisa de cerca de 5 V em SIG para ligar totalmente. Com uma placa de 3,3 V ele mal liga: passam só alguns miliampères e o motor quase não se mexe. Para uma placa de 3,3 V, use um MOSFET de nível lógico.

Seu LED mostra quando SIG está ligado.
