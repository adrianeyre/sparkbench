<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **modulo in stile ESP-01** è una scheda minuscola che è poco più di un chip Wi-Fi ESP8266, la sua memoria flash e un'antenna stampata nel rame. Funziona a 3,3 V e ha solo otto pin su due file: 3,3 V, GND, RST, CH_PD, TX, RX, GPIO 0 e GPIO 2.

Non ha una presa USB, né un regolatore di tensione, né un suo circuito di reset. Collega CH_PD (abilitazione del chip) a 3,3 V, altrimenti non parte mai, e non dargli mai 5 V. Il suo LED blu è sul pin TX e si accende quando quel pin è LOW. Due file di pin così vicine non entrano in una breadboard, quindi sta sul Banco e colleghi ogni pin con un filo.

Usalo per aggiungere il Wi-Fi a un piccolo apparecchio: un pulsante su GPIO 0 o un LED su GPIO 2 che comunica con la rete, programmato in C. In Sparkbench la rete è una rete finta dentro il tuo browser.
