<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **modulo oscillatore al quarzo** è un quarzo con il circuito che lo fa vibrare, chiusi insieme in un contenitore di metallo con quattro pin agli angoli dell'impronta di un chip a 14 pin.

Dagli 5 V su VCC e 0 V su GND e il suo pin OUT dà un'onda quadra alla sua frequenza. Non servono condensatori né resistenze.

Collega OUT all'XTAL1 di un microcontrollore per dargli il clock, o a un chip logico che ha bisogno di un clock. La sua impostazione **Frequenza** sceglie da 1 MHz a 20 MHz.
