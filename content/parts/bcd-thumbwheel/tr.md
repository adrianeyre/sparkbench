<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BCD başparmak çarkı anahtarı** 0'dan 9'a bir rakam gösterir. Değiştirmek için + ya da −'ye tıklayın. Dört pini rakamı ikili bir sayı olarak verir: pin 1, pin 2, pin 4 ve pin 8.

Açık olan her bit, kendi pinini ortak pin C'ye bağlar. C'yi GND'ye bağlayın ve INPUT_PULLUP kullanın, böylece açık bir bit DÜŞÜK okunur.

Rakamı bulmak için DÜŞÜK okunan pinlerin değerlerini toplayın. 6 için pin 2 ve 4 DÜŞÜK okunur.
