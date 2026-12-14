<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El módulo **MQ-135** lleva un sensor de gas que huele **amoníaco, benceno, humo y dióxido de carbono (CO2)**. Dentro de la tapa de malla, una perla de dióxido de estaño se calienta a unos cientos de grados; cuanto más gas hay en el aire, menor es su resistencia. Detecta de unos 10 a 1000 ppm de amoníaco, y el aire limpio se lee como unos 400 ppm de CO2.

El módulo tiene cuatro pines: **VCC** (5 V), **GND**, **AO** y **DO**. **AO** es la tensión en una resistencia de carga en serie con el sensor, así que sube cuando sube el gas: léela con `analogRead`. **DO** baja cuando AO supera el nivel fijado con la perilla azul, para una alarma sencilla sin programa.

El calentador consume unos 150 mA, demasiado para el pin de 3,3 V de una placa, y necesita unos 20 s para calentarse: hasta entonces AO lee alto. La biblioteca MQ135 convierte la lectura en una estimación de CO2: el aire limpio del exterior ronda los 400 ppm, y por encima de unos 1000 ppm una habitación se siente cargada. Úsalo para saber cuándo una habitación necesita aire fresco.
