<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **módulo de micrófono MAX9814** es un micrófono con control automático de ganancia (AGC): baja su propia ganancia con los sonidos fuertes y la sube con los suaves, así que la salida se mantiene más o menos del mismo tamaño. Eso va bien para grabar voces, pero hace que distinga mal lo fuerte de lo suave.

Sus pines son AR, OUT, GAIN, VDD (2,7–5,5 V) y GND. OUT reposa en 1,25 V y oscila como mucho 1 V hacia arriba o hacia abajo. GAIN fija la ganancia máxima: al aire 60 dB, a GND 50 dB, a VDD 40 dB. AR fija lo rápido que cambia la ganancia; déjalo al aire.

Ajusta el **Nivel de sonido** (dB) y el **Tono del sonido** durante una ejecución; lee OUT en un pin analógico como con el MAX4466.
