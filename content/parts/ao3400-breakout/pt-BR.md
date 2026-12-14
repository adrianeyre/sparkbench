<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **AO3400** é um MOSFET canal N minúsculo. Ele é tão pequeno que fica numa plaquinha breakout, para você encaixá-lo como uma peça maior. Os pinos do conector são porta, fonte e dreno.

Ele liga totalmente com apenas 2,5 V na porta. Isso faz dele uma boa escolha para placas de 3,3 V, como uma ESP32 ou uma Pico. Consegue chavear alguns ampères.

Ligue a fonte ao terra e a carga entre o dreno e o +. Ponha um resistor de 10 kΩ da porta até a fonte.

Mantenha a porta abaixo de 12 V, ou a fina camada da porta lá dentro se rompe.
