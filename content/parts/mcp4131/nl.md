<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MCP4131** is een digitale potentiometer. Hij heeft een weerstandsbaan van P0A naar P0B en een loper, P0W, die eroverheen schuift, net als een draaiknop. Een board beweegt de loper via SPI in plaats van met een hand. Er zijn 129 standen: 0 zet de loper bij P0B en 128 bij P0A, en hij begint in het midden. De hele baan is 5 kΩ, 10 kΩ, 50 kΩ of 100 kΩ, gekozen met de instelling Weerstand van het onderdeel.

Het is een chip met 8 pinnen. CS, SCK en SDI/SDO zijn zijn SPI-pinnen, en VSS en VDD voeden hem met 1,8 V tot 5,5 V. Om de loper te zetten, trek je CS LOW en stuur je twee bytes: 0x00, en dan de stand. Eén byte 0x04 zet hem één stap omhoog, en 0x08 één stap omlaag. De uiteinden van de baan moeten tussen VSS en VDD blijven.

Gebruik hem waar een programma aan de knop moet draaien: een volumeregeling, het contrast van een scherm of de versterking van een versterker.
