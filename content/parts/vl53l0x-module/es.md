<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **VL53L0X** es un sensor de distancia láser. Emite un pulso de luz láser infrarroja invisible y mide cuánto tarda la luz en rebotar: su tiempo de vuelo. Eso da la distancia en milímetros, desde unos pocos centímetros hasta unos 2 m, y no le importa de qué color sea el objetivo.

Va en una placa pequeña con seis pines: VIN, GND, SCL, SDA, GPIO1 y XSHUT. Funciona a 3,3 V o a 5 V y responde en la dirección I2C 0x29. Mantén XSHUT en bajo y se apaga; así es como das direcciones distintas a dos sensores: mantén uno apagado, cambia la dirección del otro y luego deja que arranque el primero. GPIO1 baja cuando hay una lectura lista.

Cada lectura tarda unos 33 ms por defecto; un presupuesto de tiempo mayor da lecturas más estables. Sirve para detectar obstáculos en un robot, detectar manos y medir con precisión distancias cortas.
