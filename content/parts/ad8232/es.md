<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **monitor cardíaco AD8232** es una pequeña placa roja que mide la señal eléctrica del corazón, un ECG (electrocardiograma). Tres parches adhesivos en la piel, unidos a su conector de 3,5 mm, captan unas milésimas de voltio; el chip AD8232 las amplifica y las filtra para formar una curva en su pin OUTPUT.

La curva muestra la forma de cada latido: una pequeña onda P, el pico R alto y afilado y una onda T redondeada. Lee OUTPUT con analogRead unos cientos de veces por segundo, o mírala en el Serial Plotter. LO+ y LO− pasan a alto cuando se suelta un parche, así que un Programa puede distinguir un parche suelto de una línea plana. Si pones SDN en bajo, se duerme. Funciona a 3,3 V.

Es solo para aprender, no para uso médico.
