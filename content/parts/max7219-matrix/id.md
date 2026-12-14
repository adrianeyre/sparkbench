<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Matriks LED** ini punya 64 LED merah dalam persegi 8 kali 8. Chip MAX7219 di papan menyalakannya, satu baris pada satu waktu, lebih cepat daripada yang bisa dilihat mata.

Ia berbicara lewat SPI pada DIN, CLK, dan CS. Pin DOUT-nya meneruskan data ke modul berikutnya, jadi kamu bisa merantai empat atau lebih dalam satu baris. Modul yang dirantai bisa menggulirkan pesan dari satu ke yang berikutnya.

Dipakai untuk papan tanda bergulir, ikon, dan game sederhana.
