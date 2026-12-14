<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC4067** adalah multiplekser analog enam belas kanal, di sini pada papan breakout kecil. Empat jalur alamat, S0 sampai S3, memilih satu dari kanal C0 sampai C15 dan menghubungkannya ke SIG, ke arah mana pun. Satu pin analog lalu bisa membaca enam belas knob, slider, atau sensor, satu per satu.

Papan punya enam belas pin kanal di satu sisi dan SIG, S3, S2, S1, S0, EN, VCC, dan GND di sisi lain. Ia bekerja dari 2 sampai 6 V. EN harus rendah agar kanal mana pun menyala. Setiap saklar sekitar 70 Ω saat menyala pada 5 V.

Untuk membaca kanal 5, setel S0 tinggi, S1 rendah, S2 tinggi, dan S3 rendah (5 dalam biner), lalu baca SIG.
