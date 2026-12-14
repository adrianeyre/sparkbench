<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS1307** adalah jam waktu nyata: chip yang menghitung detik, menit, jam, hari, bulan, dan tahun, lalu memberi tahu papan tanggal dan waktu lewat I2C di alamat 0x68. Jam milik papan mulai dari nol setiap kali dinyalakan. Yang ini terus berjalan.

Ia ada di papan biru kecil dengan dudukan baterai koin CR2032. Selagi daya papan menyala, jam berjalan dari VCC. Saat daya hilang, ia lanjut dari baterai, jadi waktunya masih tepat saat kamu menyalakan lagi. Cabut baterainya (matikan **Baterai koin terpasang**) dan waktu hilang setiap kali daya putus: jam mulai lagi, dalam keadaan berhenti, di 1 Januari 2000, sampai Program mengaturnya.

Di simulator, jam mulai dari tanggal dan waktu sebenarnya saat simulasi dimulai, dan berhitung sesuai kecepatan simulasi. Pin SQW-nya bisa memberi gelombang persegi, 1 Hz untuk titik dua yang berkedip di wajah jam. Ia butuh sekitar 5 V: di bawah 1,25 kali tegangan baterai 3 V-nya (sekitar 3,75 V) ia pindah ke baterai dan berhenti menjawab, jadi suplai 3,3 V tidak cukup.

Cocok untuk jam, timer, dan pencatat data yang harus ingat waktu saat dicabut.
