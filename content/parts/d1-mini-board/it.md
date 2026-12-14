<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **scheda in stile D1 mini** è una piccola scheda Wi-Fi ESP8266, grande più o meno come un francobollo. Il chip Wi-Fi e la sua memoria flash stanno sotto un coperchio di metallo direttamente sulla scheda. Funziona a 3,3 V, con i pin da D0 a D8, un ingresso analogico (A0), e pin a 5 V e 3,3 V per il resto del tuo circuito.

Il suo LED blu è su D4 e si accende quando quel pin è LOW. La programmi in C o MicroPython. Per risparmiare la batteria può andare in sonno profondo, ma si risveglia solo se colleghi D0 a RST: quando il sonno finisce, D0 manda un impulso LOW e resetta la scheda.

Usala per sensori Wi-Fi che si svegliano, inviano una lettura e tornano a dormire. In Sparkbench la rete è una rete finta dentro il tuo browser.
