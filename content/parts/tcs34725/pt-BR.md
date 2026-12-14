<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

O **TCS34725** é um sensor de cor. Atrás de sua janelinha há fotodiodos com filtros vermelho, verde e azul e um sem filtro (claro). Ele conta a luz que cada um recebe e manda as quatro contagens a uma placa por I2C, no endereço 0x29.

Fica numa placa pequena com um LED branco ao lado do sensor. O LED ilumina o que você segura na frente dele, então as cores são lidas igual numa caixa escura; ponha o pino do LED em nível baixo para desligá-lo. Você pode ajustar o ganho (1×, 4×, 16× ou 60×) e por quanto tempo ele colhe luz (2,4 ms a 614 ms). O pino INT pode ir a nível baixo quando a luz sai de uma faixa que você definiu.

Serve para separadores de cor, jogos de combinar cores e luminárias que copiam a cor de um cartão.
