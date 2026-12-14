<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Joystick modülü**, küçük bir kart üzerinde bir başparmak çubuğudur. Çubuğun altında iki 10 kΩ potansiyometre vardır. Biri sol ve sağ için, VRx üzerindedir. Diğeri aşağı ve yukarı için, VRy üzerindedir.

Çubuk ortadayken her çıkış beslemenin yarısındadır, bu yüzden analogRead yaklaşık 512 verir. Sonuna kadar itin, okuma 0'a ya da 1023'e yaklaşır.

SW'yi GND'ye bağlamak için çubuğu aşağı bastırın. SW'nin pull-up'ı yoktur, bu yüzden INPUT_PULLUP kullanın.

Tezgâh'ta, Çalıştır sırasında çubuğu sürükleyin. Bırakın, ortaya yaylanarak geri döner.
