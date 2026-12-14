<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **TF-Luna** es un pequeño lidar: envía pulsos de luz infrarroja invisible y mide cuánto tardan en volver para medir distancias de **0,2 a 8 m**, 100 veces por segundo. También informa de lo fuerte que fue el reflejo y de su propia temperatura.

Su cable de seis hilos tiene 5V, RXD/SDA, TXD/SCL, GND, CONFIG y MUX. Funciona de 3,7 V a 5,2 V, pero sus líneas de señal son de 3,3 V. Con CONFIG al aire, envía por TXD una trama de 9 bytes a 115200 baudios (empieza por 0x59 0x59). Con CONFIG conectado a GND, pasa a ser un dispositivo I2C en la dirección 0x10; no tiene resistencias pull-up propias, así que el bus las necesita.

Va bien para sensores de aparcamiento, drones que mantienen su altura y robots que hacen el mapa de una habitación. En un robot de la Arena mide la distancia real que tiene delante.
