<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **VS1053** é um decodificador de MP3 num chip. Ele pega os bytes de um arquivo MP3 (ou WAV, Ogg ou MIDI), os transforma de volta em música e os toca na sua saída de fone de ouvido, então a placa só precisa passar o arquivo adiante. Este módulo também tem uma entrada de **cartão microSD**, então os arquivos ficam no cartão. Na Bancada, o cartão tem quatro faixas, de track001.mp3 a track004.mp3: um dim-dom, uma mensagem falada, os sinos de Westminster e uma melodia.

Ele conversa com uma placa por SPI, com três pinos de seleção de chip: **XCS** para os seus registradores de comando (volume, modo, estado), **XDCS** para os dados da música e **SDCS** para o cartão. **DREQ** vai para ALTO quando ele está pronto para mais dados, e **XRST** em BAIXO o reinicia. A fileira de pinos é VCC, GND, SCK, MISO, MOSI, XCS, XDCS, SDCS, DREQ e XRST, e ele funciona com 3,3 a 5 V.

Serve para tocadores de música, campainhas falantes e efeitos sonoros. Um Programa usa a biblioteca **Adafruit_VS1053** em C ou o driver **vs1053_syn** em MicroPython: inicie-o, ajuste o volume e toque um arquivo pelo nome.
