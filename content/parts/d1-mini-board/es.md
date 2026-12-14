<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **placa estilo D1 mini** es una pequeña placa Wi-Fi ESP8266, del tamaño de un sello. El chip Wi-Fi y su memoria flash van bajo una tapa metálica sobre la misma placa. Funciona a 3,3 V, con los pines D0 a D8, una entrada analógica (A0) y pines de 5 V y 3,3 V para el resto de tu circuito.

Su LED azul está en D4 y se enciende cuando ese pin está en bajo. La programas en C o MicroPython. Para ahorrar batería puede entrar en sueño profundo, pero solo vuelve a despertar si conectas D0 a RST: cuando termina el sueño, D0 da un pulso en bajo y reinicia la placa.

Úsala para sensores Wi-Fi que despiertan, envían una lectura y vuelven a dormir. En Sparkbench la red es una red simulada dentro de tu navegador.
