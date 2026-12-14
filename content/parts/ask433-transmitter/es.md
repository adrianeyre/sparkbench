<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **transmisor de 433 MHz** es la mitad que envía del enlace de radio más barato que existe. Mientras su pin DATA está en alto, envía una portadora de radio en 433 MHz; mientras DATA está en bajo, se queda en silencio. Encender y apagar así la portadora se llama modulación por desplazamiento de amplitud (ASK), o modulación todo o nada.

Es una pequeña placa verde cuadrada con tres pines: DATA, VCC y GND. VCC admite de 3 a 12 V, y con más voltios llega más lejos. Su lata metálica redonda es el resonador SAW que fija la frecuencia. Un cable de 17 cm soldado al pad ANT (un cuarto de la longitud de onda) hace el alcance mucho mayor.

Por sí solo solo enciende y apaga una portadora, así que una placa usa la biblioteca RadioHead (`RH_ASK`) para convertir un mensaje en una ráfaga de pulsos con un patrón de inicio y una suma de comprobación. Un receptor de 433 MHz en la misma frecuencia lo oye. Los mismos módulos también existen para 315 MHz; una pareja de 315 MHz no puede oír a una pareja de 433 MHz. Van bien para timbres inalámbricos, interruptores remotos y balizas de sensores sencillas.
