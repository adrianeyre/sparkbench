<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4013** berisi dua flip-flop D. Masing-masing mengingat satu bit.

Saat CLK berubah dari rendah ke tinggi, Q menyalin D. Di waktu lain Q mempertahankan nilainya. Q̄ selalu kebalikan dari Q.

SET dan RST bekerja seketika, tanpa clock. Tinggi pada SET membuat Q tinggi, dan tinggi pada RST membuatnya rendah. Jaga keduanya di − kalau kamu tidak memakainya.

Sambungkan Q̄ ke D dan setiap pulsa clock membalik Q. Itu membagi clock dengan 2, atau membuat saklar tekan-nyala, tekan-mati. Ia adalah chip CMOS yang bekerja dari 3 V sampai 15 V.
