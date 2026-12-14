<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC165**, üç kart pini üzerinden sekiz girişi okuyan bir kaydırmalı yazmaçtır (shift register). SH/LD̄'yi düşüğe çekmek, A'dan H'ye seviyeleri aynı anda çipin içine kopyalar. SH/LD̄ yeniden yüksekken CLK üzerindeki her yükselen kenar her biti QH'ye doğru bir yer kaydırır, böylece kart onları tek bir pinde birbiri ardına okur.

2 ile 6 V arasında beslenen 16 pinli bir çiptir. Saatin çalışması için CLK INH düşük olmalıdır; Q̄H aynı biti tersine çevirmiş verir. SER yazmacı diğer uçtan doldurur: onu ikinci bir 74HC165'in QH'sine bağla, kart on altı girişi bir seferde okur.

Her girişin belirli bir seviyeye ihtiyacı vardır, bu yüzden düğmeler bir pull-up ya da pull-down direnciyle gider. Düğme panelleri, DIP anahtar ayarları ve klavyeler için uygundur. C'de `shiftIn` bir bayt okur; MicroPython'da `machine.Pin` ile saat verirsin.
