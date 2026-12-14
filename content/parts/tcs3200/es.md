<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **TCS3200** es un sensor de color que responde con una onda cuadrada en su pin OUT. Cuanto más brillante es la luz que pasa por el filtro elegido, mayor es la frecuencia. Una placa la mide con `pulseIn`, y puedes verla en un osciloscopio.

Los pines S2 y S3 eligen el filtro: ambos en bajo para rojo, bajo y alto para azul, alto y bajo para claro (sin filtro), ambos en alto para verde. Los pines S0 y S1 escalan la frecuencia: ambos en bajo apaga la salida; luego 2%, 20% o 100% de la velocidad total. OE en bajo enciende la salida.

Está en una placa cuadrada con el chip sensor en el centro y cuatro LED blancos alrededor, que iluminan lo que hay delante. Sirve para máquinas clasificadoras por color y seguidores de línea que distinguen colores.
