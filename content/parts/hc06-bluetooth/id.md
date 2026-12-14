<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HC-06** adalah modul serial Bluetooth, sepupu yang lebih sederhana dari HC-05. Sambungkan ke port serial papan, maka apa yang dikirim papan lewat TX diteruskan lewat Bluetooth ke ponsel, dan apa yang dikirim ponsel tiba di RX papan, pada 9600 baud.

Ia punya empat Pin (VCC, GND, TXD, dan RXD), sedangkan HC-05 punya enam: tidak ada EN maupun STATE. Ia hanya bisa menjadi slave, jadi ia menunggu ponsel atau master HC-05 tersambung kepadanya; ia tidak pernah bisa memulai sambungan sendiri. VCC menerima 3,6 sampai 6 V dan RXD serta TXD bekerja pada 3,3 V, jadi TX papan 5 V melewati pembagi tegangan (1 kΩ dan 2 kΩ) ke RXD.

Ia menjawab perintah AT kapan pun tidak ada yang tersambung, tanpa tombol yang perlu ditekan. Jawabannya tidak punya akhir baris: `AT` memberi OK, dan `AT+NAMEROBOT` mengganti namanya dan memberi OKsetname. Cocok untuk proyek yang dikendalikan ponsel, ketika papan hanya menunggu untuk disambungkan.
