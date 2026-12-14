<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DRV8833** adalah papan kecil dengan dua H-bridge. Ia bisa menjalankan dua motor DC kecil, atau satu stepper, dari 2,7 V sampai 10,8 V.

Setiap motor punya dua masukan. Satu tinggi dan satu rendah memutar motor ke satu arah. Tukar keduanya dan motor berputar ke arah lain. Keduanya rendah membuatnya meluncur bebas, dan keduanya tinggi mengeremnya.

Untuk mengatur kecepatan, kirim PWM ke satu masukan dan jaga yang lain tetap rendah.

EEP harus tinggi, kalau tidak chip-nya tidur. Setiap keluaran memberi sampai sekitar 1,5 A.
