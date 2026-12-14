<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Monitor jantung AD8232** adalah papan merah kecil yang mengukur sinyal listrik jantung, yaitu EKG (elektrokardiogram). Tiga bantalan lengket di kulit, yang tersambung ke soket 3,5 mm-nya, menangkap beberapa per seribu volt; chip AD8232 menguatkan dan menyaringnya menjadi grafik pada pin OUTPUT-nya.

Grafik itu menunjukkan bentuk setiap detak: gelombang P yang kecil, puncak R yang tinggi dan tajam, lalu gelombang T yang membulat. Baca OUTPUT dengan analogRead beberapa ratus kali per detik, atau lihat di Serial Plotter. LO+ dan LO− menjadi tinggi saat sebuah bantalan lepas, jadi Program bisa membedakan bantalan yang longgar dari garis datar. Menarik SDN ke rendah membuatnya tidur. Ia bekerja dengan 3,3 V.

Alat ini hanya untuk belajar, bukan untuk keperluan medis.
