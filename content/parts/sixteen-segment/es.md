<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **display de 16 segmentos** muestra un carácter usando dieciséis LED con forma de barra y un punto. Además del contorno de un dígito de 7 segmentos (con sus barras de arriba, abajo y en medio partidas en dos), tiene seis trazos interiores: tres que suben desde el centro y tres que bajan.

Con ellos puede dibujar letras además de números, como las letras de un letrero antiguo.

En esta versión de cátodo común, todos los cátodos de los LED están unidos al pin COM. Conecta COM a 0 V y pon cada pin de segmento en alto a través de su propia resistencia. Se pueden multiplexar varios, un carácter cada vez, como un display de 4 dígitos.

Se usa para mostrar letras y palabras cortas.
