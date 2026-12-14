<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **74HC245** passa otto segnali tra due lati, A e B. Si chiama transceiver di bus.

Quando DIR è alto, da B0 a B7 copiano da A0 ad A7. Quando DIR è basso, A copia B. Ogni uscita è forte, quindi può rinforzare segnali deboli.

Quando OĒ è alto, si scollega da entrambi i lati. Allora altri chip possono usare gli stessi fili. È così che molti chip condividono un solo bus dati.

Funziona da 2 V a 6 V e ha 20 pin.
