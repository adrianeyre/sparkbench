<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **MAX232** es un chip que deja a una placa hablar con un antiguo puerto serie RS-232. La línea serie de una placa va de 0 V a 5 V. Una línea RS-232 va de unos −8 V a +8 V, y está al revés: en reposo está a −8 V.

El chip fabrica esas tensiones altas a partir de 5 V. Usa cuatro condensadores de 1 µF como bomba de carga. Ponlos en C1+ y C1−, C2+ y C2−, V+ y V−.

T1IN recibe el TX de la placa, y T1OUT lo envía como RS-232. R1IN recibe una línea RS-232, y R1OUT se la da al RX de la placa.

Dos chips MAX232 espalda con espalda dejan a dos placas hablar por un cable largo.
