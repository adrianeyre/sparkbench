<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **sensor TDS** mide los sólidos disueltos totales: cuánta sal, minerales y otras cosas hay disueltas en el agua, en partes por millón (ppm). El agua del grifo suele tener 100–300 ppm, y el agua de lluvia casi 0.

Una sonda de dos varillas va dentro del agua y su cable se enchufa a una pequeña placa con tres pines: A (la señal), + (3,3–5,5 V) y −. A va de 0 V hasta unos 2,3 V para 0 a 1000 ppm, siguiendo la curva cúbica de la placa: ppm = (133,42 V³ − 255,86 V² + 857,39 V) × 0,5. El agua caliente conduce mejor, así que la lectura sube un 2 % por cada °C por encima de 25 °C; un programa lo corrige dividiendo el voltaje entre 1 + 0,02 × (temperatura − 25).

Ajusta los **Sólidos disueltos (TDS)** y la **Temperatura** del agua durante una ejecución.
