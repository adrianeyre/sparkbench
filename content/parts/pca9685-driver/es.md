<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **controlador de servos PCA9685** crea 16 salidas PWM a partir de dos cables I2C, así que un microcontrolador puede controlar muchos servos o atenuar muchos LED.

Tú fijas su frecuencia, 50 Hz para servos, y luego cuándo se enciende y se apaga cada salida en cada ciclo. Los servos se alimentan desde el terminal V+ con su propia fuente, no desde el microcontrolador.

Se usa en brazos de robot, robots caminantes y otros proyectos con muchos servos.
