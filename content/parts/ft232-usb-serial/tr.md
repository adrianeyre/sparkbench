<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**FT232 USB-seri modülü**, tıpkı bir CH340 gibi, bir kartın seri Pinlerini bilgisayara bağlar. Pinleri standart FTDI sırasındadır: GND, CTS, VCC, TXD, RXD, DTR.

TXD çipin RX'ine, RXD de onun TX'ine gider. Toprakları birleştirin.

Bilgisayar portu açtığında DTR düşüğe gider. 100 nF'lık bir kondansatör üzerinden, Arduino tarzı bir çipi programına baştan başlaması için sıfırlayabilir.

Ayarlarındaki baud hızını programa uyacak şekilde ayarlayın.
