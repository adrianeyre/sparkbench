<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El módulo **MQ-7** lleva un sensor de gas que huele **monóxido de carbono (CO)**. Dentro de la tapa de malla, una perla de dióxido de estaño se calienta a unos cientos de grados; cuanto más gas hay en el aire, menor es su resistencia. Detecta de unos 20 a 2000 ppm.

El módulo tiene cuatro pines: **VCC** (5 V), **GND**, **AO** y **DO**. **AO** es la tensión en una resistencia de carga en serie con el sensor, así que sube cuando sube el gas: léela con `analogRead`. **DO** baja cuando AO supera el nivel fijado con la perilla azul, para una alarma sencilla sin programa.

El calentador consume unos 150 mA, demasiado para el pin de 3,3 V de una placa, y necesita unos 30 s para calentarse: hasta entonces AO lee alto. El MQ-7 real debe alternar su calentador entre 5 V y 1,4 V; este lo mantiene encendido, como se usan la mayoría de los módulos de aficionado. Úsalo como aviso de monóxido de carbono cerca de una caldera o una estufa, nunca como única alarma de una casa.
