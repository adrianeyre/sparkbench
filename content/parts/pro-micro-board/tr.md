<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Pro Micro tarzı kart**, ATmega32U4 çevresinde yapılmış küçük bir 5 V kartıdır. Çoğu karttan farklı olarak çipinde yerleşik USB vardır, bu yüzden USB-seri çipine ihtiyaç duymaz.

Bu, onun bir **USB klavye ya da fare** gibi davranabileceği anlamına gelir. Keyboard ve Mouse kütüphaneleriyle bir Program bilgisayarda yazı yazabilir ve tuşlara basabilir ya da imleci hareket ettirip tıklayabilir. Ne yazdığını oyun bilgisayarında izleyin.

Seri portu USB'nin kendisidir; TXO ve RXI pinleri ikinci bir port olan Serial1'dir. İki LED'i USB trafiğini gösterir; 17. pindeki RX LED'i pin LOW olduğunda yanar.
