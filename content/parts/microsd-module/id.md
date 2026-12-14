<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Modul kartu microSD** menampung kartu microSD agar papan bisa menyimpan berkas di dalamnya, seperti catatan pembacaan setiap beberapa detik. Papan berbicara dengan kartu lewat SPI: SCK, MOSI, MISO, dan CS. Berkas yang kamu tulis tampil di panel **Kartu SD** selagi simulasi berjalan, tempat kamu bisa membaca atau mengunduhnya.

Ia ada di papan biru kecil dengan enam pin: GND, VCC, MISO, MOSI, SCK, dan CS. Kartu butuh 3,3 V, jadi papan ini punya regulator dan pengubah level. Beri VCC 5 V: pada 3,3 V regulator tidak sanggup dan kartu tetap diam. Pin masukan menerima sinyal 5 V, dan MISO menjawab pada 3,3 V, yang masih terbaca tinggi oleh papan 5 V.

Kartu di sini hanya pura-pura: ia menyimpan sistem berkas mirip FAT yang hidup di dalam simulasi. Tekan **Reset** dan kartu kosong lagi. Mencabut kartu atau memutus daya tetap menyimpan berkasnya. Kartu ditulis dalam blok 512 byte, jadi teks baru sampai ke kartu saat berkas di-flush atau ditutup.
