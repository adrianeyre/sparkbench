<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TFT ekran** tam renk gösterir. Bu, 1.3 inç genişliğinde, kare, IPS panelde 240'a 240 pikseli olan bir ekrandır, bu yüzden her açıdan keskin görünür.

SCL (saat) ve SDA (veri) üzerinden SPI ile konuşur. DC komut mu veri mi olduğunu söyler ve RES onu yeniden başlatır. Bu modülde **CS pini yoktur**, bu yüzden her zaman dinler: SPI kablolarını başka bir cihazla paylaşamaz. BLK düşük çekildiğinde arka ışığı kapatır; açık bırakılırsa açık kalır.

Her piksel 16 bitlik bir RGB565 rengidir. IPS panellerin gerçek renkleri göstermesi için "invert" (ters çevir) komutu gerekir; kütüphane bunu sizin için gönderir.

Parlak göstergeler, saat yüzleri ve resimler için kullanılır.
