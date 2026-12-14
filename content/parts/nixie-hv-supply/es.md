<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **fuente de alta tensión para nixie** es un pequeño convertidor elevador. Toma de 9 a 16 V de una alimentación normal y los convierte en unos **170 V** de continua, que es lo que necesitan los tubos nixie para brillar. Un pequeño trimmer ajusta la salida entre 140 y 200 V.

Conecta VIN y GND a tu alimentación de 12 V, y HV a la resistencia de ánodo del tubo. La entrada consume más corriente de la que da la salida, porque el convertidor sube la tensión: la potencia que entra es la potencia que sale, más un poco que se pierde como calor.

Solo puede dar unos pocos miliamperios, pero es de sobra para una fila de tubos.

**Seguridad:** 170 V pueden dar una descarga dolorosa y peligrosa, y su condensador sigue cargado un rato después de apagarla. En la vida real, nunca toques el pin HV mientras tiene alimentación.

Se usa para alimentar tubos nixie.
