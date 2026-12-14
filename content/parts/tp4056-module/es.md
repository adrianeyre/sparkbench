<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **módulo TP4056** carga una celda de iones de litio con 5 V. Une 5 V a IN+ e IN−, y la celda a B+ y B−.

Primero carga con una corriente fija, que marca la resistencia de programación. Cuando la celda llega a 4,2 V, mantiene 4,2 V y la corriente baja poco a poco. Cuando la corriente es pequeña, para. La luz roja significa que está cargando y la azul que está llena.

OUT+ y OUT− están unidos a la celda, así que un proyecto puede funcionar con ella. Si la celda se queda muy baja, el módulo desconecta OUT− para protegerla. Durante una ejecución la celda se carga, así que su tensión sube.
