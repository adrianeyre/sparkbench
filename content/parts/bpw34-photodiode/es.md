<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **fotodiodo BPW34** es un sensor de luz plano con una gran ventana cuadrada. La luz que cae sobre él crea una pequeña corriente.

Conéctalo al revés: el cátodo (K) a +, y el ánodo (A) a GND a través de una resistencia. Así su corriente crece con la luz. En una habitación luminosa son unos 70 µA. Con 10 kΩ, eso da unos 0,7 V en la resistencia, que analogRead puede medir.

Solo, sin nada más en el circuito, da unos 0,35 V con luz fuerte, como una diminuta célula solar.

En el Banco, arrastra hacia arriba o hacia abajo sobre él durante una ejecución para cambiar la luz.
