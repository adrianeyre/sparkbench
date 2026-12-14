<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4017** adalah pencacah dekade. Ia punya sepuluh keluaran, Q0 sampai Q9, dan hanya satu yang tinggi pada satu waktu.

Setiap kali CLK berubah dari rendah ke tinggi, keluaran yang tinggi bergeser satu. Setelah Q9 ia kembali ke Q0. Pasang LED di setiap keluaran dan cahayanya berlari sepanjang barisan. Itulah LED chaser.

Tahan CLK INH tinggi untuk menghentikannya. Tinggi pada RST mengembalikannya ke Q0. Sambungkan Q5 ke RST dan ia hanya menghitung sampai 4. CO tinggi untuk hitungan 0 sampai 4, jadi ia bisa memberi clock ke chip kedua.

Ia adalah chip CMOS. Ia bekerja dari 3 V sampai 15 V dan lambat, sekitar 300 ns. Ikat masukan yang tidak kamu pakai ke + atau −.
