<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **LCD gráfico** muestra 128 por 64 píxeles oscuros en un panel claro con retroiluminación. Su controlador ST7920 puede hablar por ocho cables de datos en paralelo, o en serie por solo tres.

Para el modo serie, conecta **PSB** a 0 V. Entonces **RS** pasa a ser la selección de chip (alto para escuchar), **R/W** lleva los datos y **E** es el reloj. Si PSB se deja al aire, la resistencia pull-up de la placa mantiene la pantalla en modo paralelo y no hace caso a los cables serie.

Aliméntalo con 5 V en VDD y VSS, y enciende la retroiluminación desde BLA (+) y BLK (−). La biblioteca U8g2 dibuja en una imagen en memoria y luego la envía toda de una vez.

Se usa para menús, gráficas y texto grande y fácil de leer.
