<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Sensor denyut nadi** adalah cakram bundar kecil dengan LED hijau dan sensor cahaya berdampingan. Tekan ujung jari di atasnya dan cahaya hijau bersinar ke dalam kulit; pada setiap detak jantung, darah di jari sedikit membengkak dan menyerap lebih banyak cahaya, jadi lebih sedikit cahaya yang kembali ke sensor.

Kabel sinyalnya (S) memberi tegangan analog yang berada di setengah tegangan catu saat tidak ada apa pun di atasnya, dan naik turun sekitar sepertiga tegangan catu begitu ada jari: naik cepat di setiap detak, turun lebih lambat, dan ada tonjolan kecil (takik dikrotik) saat katup jantung menutup. Ia disambung dengan tiga kabel: S, + (3 sampai 5 V), dan −. Baca S dengan analogRead sekitar 50 kali per detik dan hitung puncaknya untuk menghitung detak per menit.

Cocok untuk pemantau detak jantung dan proyek kebugaran. Alat ini hanya untuk belajar, bukan untuk keperluan medis.
