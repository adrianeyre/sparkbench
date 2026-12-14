## title

Zonas táctiles en un teclado

## summary

Un MPR121 detecta un dedo cerca de cualquiera de doce zonas sin partes móviles. Una placa enumera las zonas que tocas.

## complete

Tu teclado táctil funciona. El chip MPR121 detecta el diminuto cambio en cada zona cuando se acerca un dedo. La placa le pregunta por I2C qué zonas se tocan, imprime el número de cada una y enciende el LED mientras se toque alguna.

## step:add-led

El **teclado táctil (MPR121)** ya está en el Banco, conectado a la placa: VCC a **3V3**, SDA a **A4** y SCL a **A5**. Añade un **LED** rojo y una resistencia de 220 Ω para mostrar un toque. La resistencia va del pin **D13** de la placa a la pata larga del LED. La pata corta va junto al cable negro.

## step:touch-a-pad

Pulsa **Ejecutar**. Selecciona el teclado y pulsa **Zona táctil 5**. La placa imprime que se tocó la zona, y el LED se enciende.

## tip:touch-a-pad

Pulsa **Ejecutar**, luego selecciona el teclado y pulsa **Zona táctil 5**.

## hint:needs-led

Arrastra un **LED** desde el cajón **Piezas**.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:keypad-sda-not-on-a4

El Cable SDA del teclado debe llegar al pin **A4** de la placa. Ya está conectado: no lo muevas.

## hint:led-not-on-d13

La resistencia y el LED deben formar una cadena desde el pin **D13** de la placa hasta el cable negro. La pata larga del LED mira a la resistencia.

## hint:no-touch

La placa no ha detectado ningún toque. Pulsa **Ejecutar** y luego pulsa **Zona táctil 5**.

## hint:led-lit

La corriente del LED todavía no es la correcta.

## hint:no-touch-seen

El LED está apagado. Pulsa **Ejecutar**, selecciona el teclado y pulsa **Zona táctil 5**.

## deeper:capacitive-touch

Un dedo cerca de una zona le añade un poquito de capacidad. El MPR121 carga y descarga cada zona muchas veces por segundo y nota el cambio. No hace falta presionar nada, y la zona puede estar detrás de una capa fina de plástico.
