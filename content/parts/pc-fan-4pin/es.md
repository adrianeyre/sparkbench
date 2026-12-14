<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **ventilador de PC de 4 pines** es un ventilador de ordenador de 12 V que puedes controlar.

El cable azul es PWM. Mándale una señal PWM para fijar la velocidad. Sin señal, gira a tope.

El cable verde es el tacómetro. Da dos pulsos en cada vuelta. Es de drenador abierto, así que ponle una resistencia pull-up. Cuenta los pulsos para calcular la velocidad.

Une el GND del ventilador al GND de la placa.
