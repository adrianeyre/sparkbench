<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **motor paso a paso con reductora 28BYJ-48** gira un pequeño paso cada vez, así que puedes mover su eje a un ángulo exacto. Una caja de engranajes en su interior hace unos 2048 pasos por cada vuelta del eje.

Tiene cinco cables. El rojo es el común y va a 5 V; los otros cuatro son sus fases. Una placa controladora como el ULN2003 conecta una fase cada vez a tierra. Conmútalas en el orden correcto y el eje da pasos; en el orden equivocado solo tiembla, y si lo haces demasiado rápido se salta pasos.

Se usa a menudo para movimientos lentos y exactos: una aguja, una válvula, una pequeña plataforma giratoria.
