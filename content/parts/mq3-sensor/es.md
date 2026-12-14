<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El módulo **MQ-3** lleva un sensor de gas que huele **vapor de alcohol**. Dentro de la tapa de malla, una perla de dióxido de estaño se calienta a unos cientos de grados; cuanto más gas hay en el aire, menor es su resistencia. Detecta de unos 0,05 a 10 mg/L de alcohol en el aire.

El módulo tiene cuatro pines: **VCC** (5 V), **GND**, **AO** y **DO**. **AO** es la tensión en una resistencia de carga en serie con el sensor, así que sube cuando sube el gas: léela con `analogRead`. **DO** baja cuando AO supera el nivel fijado con la perilla azul, para una alarma sencilla sin programa.

El calentador consume unos 150 mA, demasiado para el pin de 3,3 V de una placa, y necesita unos 10 s para calentarse: hasta entonces AO lee alto. Los alcoholímetros usan el mismo sensor, con una calibración contra muestras conocidas. Úsalo para proyectos de alcoholímetro y para detectar licor derramado.
