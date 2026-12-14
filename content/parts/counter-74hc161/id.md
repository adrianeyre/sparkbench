<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC161** adalah pencacah biner 4 bit. Q0 sampai Q3 memberi hitungannya, dari 0 sampai 15.

Ia menghitung saat CP berubah dari rendah ke tinggi, tetapi hanya selama CEP dan CET keduanya tinggi. Keempat bit berubah pada saat yang sama.

Rendah pada MR̄ langsung membuatnya menjadi 0. Rendah pada PĒ memuat bilangan di D0 sampai D3 pada clock berikutnya. TC menjadi tinggi di 15, siap memberi clock ke chip berikutnya.

Ia bekerja dari 2 V sampai 6 V. Ikat masukan yang tidak kamu pakai ke + atau −.
