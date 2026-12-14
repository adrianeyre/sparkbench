## title

Seguir con cualquier amplificador operacional

## summary

Muchos amplificadores operacionales simples hacen el mismo trabajo. Usa cualquiera para copiar la tensión de un mando y encender un LED.

## complete

Tu seguidor funciona. El amplificador operacional copia la tensión del mando en su salida, y el LED toma su corriente del amplificador operacional, no del mando. Un 741, un TL071, un OP07 o un CA3140 harían este trabajo.

## step:add-op-amp

Añade un **amplificador operacional** simple. El clásico **741** es un buen comienzo. Un **TL071**, **OP07** o **CA3140** también sirve. Su entrada + va junto a la pata central del mando. Luego añade un **Cable** desde su salida hasta su entrada −. Eso es la **realimentación**. Pulsa **Ejecutar**. La salida copia el mando: unos 4,5 V.

## step:add-led

Añade un **LED** desde la resistencia de 330 Ω hasta el cable negro. Su pata larga mira hacia la resistencia. Selecciona el mando y pon la **Posición del mando** en 0,7. Pulsa **Ejecutar**. La salida sigue copiando el mando, y el LED se enciende.

## hint:needs-op-amp

Arrastra un amplificador operacional simple desde el cajón **Piezas**. Un 741 es una buena elección.

## hint:short-circuit

Los lados + y − están unidos directamente. Quita el Cable que los une.

## hint:no-power

El Pin de alimentación + del amplificador operacional debe compartir columna con el cable rojo. Su Pin de alimentación − va al cable negro.

## hint:input-not-on-knob

La entrada + del amplificador operacional debe compartir columna con la pata central del mando, el cursor.

## hint:no-feedback

Une la salida del amplificador operacional con su entrada − mediante un Cable.

## hint:output-wrong

La salida no copia el mando. Revisa el Cable de realimentación y que la **Posición del mando** esté en el centro.

## hint:led-not-on-output

La resistencia y el LED deben formar una cadena desde la salida del amplificador operacional hasta el cable negro. La pata larga del LED mira hacia la resistencia.

## hint:output-sags

La salida no es de unos 6,3 V. Pon la **Posición del mando** del mando en 0,7 y comprueba que el LED no esté unido directamente al mando.

## hint:led-current

El LED aún no hace lo que debe.

## hint:led-dim

El LED está tenue. Sube el mando a 0,7 y pulsa **Ejecutar**.

## deeper:single-chips

Estos chips tienen todos un amplificador operacional dentro y las mismas patas. Se diferencian por dentro. El 741 es el viejo clásico. El TL071 y el CA3140 tienen una resistencia de entrada muy alta, así que casi no cargan el mando. El OP07 está hecho para errores diminutos, así que se mantiene preciso. Para un LED y un mando, cualquiera de ellos sirve.
