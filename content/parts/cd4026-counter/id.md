<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4026** adalah pencacah dekade yang menggerakkan display 7 segmen sendiri. Sambungkan keluaran a sampai g-nya ke display katoda bersama.

Setiap kali CLK berubah dari rendah ke tinggi, ia menghitung naik satu dan menampilkan angka yang baru. Setelah 9 ia menampilkan 0 lagi.

DEI harus tinggi supaya display menyala. CO menjadi tinggi saat ia berpindah dari 9 ke 0, jadi ia bisa memberi clock ke chip untuk angka berikutnya. RST tinggi membuatnya menjadi 0.

Ia adalah chip CMOS yang bekerja dari 3 V sampai 15 V. Keluarannya lemah, jadi display yang dipasang padanya redup tetapi tidak butuh resistor.
