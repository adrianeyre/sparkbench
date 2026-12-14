<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**24LC256**, bir EEPROM'dur: güç kapalıyken bile 32 KB, yani 32.768 bayt veri saklar. Bir kart ona I2C üzerinden yazar ve ondan okur; her bayt için iki baytlık bir adres kullanır.

64 baytlık sayfalar hâlinde yazar. Bir sayfanın sonunu aşan yazma, aynı sayfanın başına sarar. Her yazmadan sonra çip 5 ms'ye kadar meşgul olur ve hatta yanıt vermez, bu yüzden programın beklemesi ya da yeniden sorması gerekir.

**A0**, **A1** ve **A2** adresini 0x50 ile 0x57 arasında belirler. **WP** HIGH iken yazmaları yok sayar. 2,5 V ile 5,5 V arasında çalışır ve her bayt yaklaşık bir milyon kez yazılabilir.

Ayarları, yüksek skorları ve kaydedilen okumaları güç kesilmesi boyunca saklamak için kullanılır.
