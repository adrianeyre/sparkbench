<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HC-05** adalah modul serial Bluetooth. Teks yang dikirim papan ke pin RXD-nya keluar dari pin TXD modul yang dipasangkan dengannya, dan sebaliknya, pada 9600 baud. Bagi papan, ia hanyalah port serial.

Dua HC-05 berpasangan saat mereka punya nama pasangan yang sama dan satu menjadi master sementara yang lain slave. Nyalakan **Ponsel tiruan** di Pengaturan slave dan ia berpasangan dengan ponsel pura-pura. Kamu bisa membaca dan mengetik teks ponsel itu di Monitor jaringan. Pin STATE HIGH selagi ia berpasangan.

Tahan EN HIGH saat dinyalakan dan ia mulai dalam mode perintah AT pada 38400 baud. Lalu ia menjawab perintah seperti `AT`, `AT+NAME?`, dan `AT+ROLE=1`, yang mengubah nama dan perannya. Modul menerima 3,6 V sampai 6 V di VCC, tetapi RXD adalah masukan 3,3 V. Dari papan 5 V, beri RXD lewat pembagi tegangan (1 kΩ dan 2 kΩ).
