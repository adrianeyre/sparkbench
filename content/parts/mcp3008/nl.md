<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MCP3008** is een analoog-digitaalomzetter (ADC) met acht ingangen. Hij meet de spanning op elk van zijn kanalen, CH0 tot CH7, als een getal van 0 tot 1023, waarbij 1023 de spanning op zijn VREF-pin is. Hij stuurt dat getal via SPI naar een board. Twee kanalen kunnen ook als paar gelezen worden, om het verschil ertussen te meten.

Het is een chip met 16 pinnen en een inkeping aan de kant van pin 1. De acht kanalen lopen langs één kant. Langs de andere kant zitten zijn voeding (VDD en VREF, dan AGND en DGND) en zijn vier SPI-pinnen: CLK, DOUT, DIN en CS. Een meting begint als CS LOW wordt en er een startbit op DIN aankomt. Het antwoord komt terug op DOUT, één bit per kloktik.

Hij geeft een board zonder analoge ingangen, zoals de Pi-achtige computer, er acht. Gebruik hem voor knoppen om aan te draaien, joysticks en licht- of temperatuursensoren. Voed hem met 3,3 V bij een board van 3,3 V, zodat DOUT nooit hoger komt dan de pinnen van het board aankunnen.
