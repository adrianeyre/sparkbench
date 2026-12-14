<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **AO3400** es un diminuto MOSFET de canal N. Es tan pequeño que va sobre una plaquita adaptadora, para que puedas enchufarlo como una pieza más grande. Sus pines de conector son puerta, fuente y drenador.

Se enciende del todo con solo 2,5 V en la puerta. Eso lo hace ideal para placas de 3,3 V como un ESP32 o una Pico. Puede conmutar unos pocos amperios.

Conecta la fuente a tierra y la carga entre el drenador y +. Añade una resistencia de 10 kΩ de la puerta a la fuente.

Mantén la puerta por debajo de 12 V, o la fina capa de la puerta que hay dentro se romperá.
