<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **MCP3008** es un convertidor analógico-digital (ADC) con ocho entradas. Mide la tensión en cualquiera de sus canales, de CH0 a CH7, como un número de 0 a 1023, donde 1023 es la tensión en su pin VREF. Envía ese número a una placa por SPI. También se pueden leer dos canales como pareja, para medir la diferencia entre ellos.

Es un chip de 16 pines con una muesca en el extremo del pin 1. Los ocho canales van a lo largo de un lado. En el otro lado están su alimentación (VDD y VREF, luego AGND y DGND) y sus cuatro pines SPI: CLK, DOUT, DIN y CS. Una lectura empieza cuando CS pasa a LOW y llega un bit de inicio por DIN. La respuesta vuelve por DOUT, un bit por cada pulso de reloj.

Le da ocho entradas analógicas a una placa que no tiene ninguna, como el ordenador de estilo Pi. Úsalo para mandos, joysticks y sensores de luz o de temperatura. Aliméntalo a 3,3 V para una placa de 3,3 V, así DOUT nunca supera lo que aguantan los pines de la placa.
