<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Pengubah level **TXS0108** menghubungkan dua tegangan logika pada delapan jalur sekaligus, dua arah, tanpa pin arah. Sisi A bekerja pada tegangan lebih rendah, 1,2 sampai 3,6 V di VA; sisi B pada yang lebih tinggi, 1,65 sampai 5,5 V di VB. Tinggi di A1 keluar sebagai tinggi pada tegangan VB di B1, dan tinggi 5 V di B1 keluar di A1 tidak lebih dari VA.

Ia ada di papan kecil dengan dua baris: VA, A1 sampai A8, dan OE di satu baris, VB, B1 sampai B8, dan GND di baris lain. OE harus tinggi (ikat ke VA) agar kanal bekerja; saat rendah, kedua sisi mengambang. VA harus selalu suplai yang lebih rendah.

Setiap kanal meneruskan sinyal lewat saklar dengan pull-up lemah, jadi cocok untuk masukan logika, seperti keluaran sensor 5 V ke papan 3,3 V, tetapi tidak untuk LED atau beban lain yang butuh arus.
