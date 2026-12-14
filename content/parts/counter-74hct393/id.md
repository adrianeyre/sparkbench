<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Penghitung biner 74HCT393** berisi dua penghitung 4 bit yang terpisah. Masing-masing menghitung pulsa pada masukan clock-nya dalam biner, dari 0 sampai 15, lalu mulai lagi dari 0.

Ini chip 14 pin dengan takik di ujung pin 1. Setiap penghitung punya masukan clock, pin reset yang mengembalikannya ke 0 saat dibuat tinggi, dan empat keluaran. Hitungan naik saat clock turun dari tinggi ke rendah. Chip HCT bekerja pada 5 V dan menerima level sinyal TTL.

Setiap keluaran berjalan setengah secepat keluaran sebelumnya, jadi praktis untuk membagi clock.
