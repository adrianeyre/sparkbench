<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC138** adalah dekoder 3-ke-8. Ia punya tiga masukan alamat, A0 sampai A2, dan delapan keluaran, Ȳ0 sampai Ȳ7.

Alamatnya adalah bilangan dari 0 sampai 7. Keluaran dengan nomor itu menjadi rendah, dan semua yang lain tetap tinggi. Jadi tiga Pin bisa memilih satu dari delapan hal.

Ia hanya bekerja saat Ē1 dan Ē2 rendah dan E3 tinggi. Kalau tidak, semua keluaran tinggi.

LED dari + lewat resistor ke sebuah keluaran menyala saat keluaran itu dipilih. Ia bekerja dari 2 V sampai 6 V.
