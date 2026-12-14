<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Catu tegangan tinggi nixie** adalah pengubah penaik tegangan (boost converter) kecil. Ia mengambil 9 sampai 16 V dari catu daya biasa dan mengubahnya menjadi sekitar **170 V** DC, yang dibutuhkan tabung nixie untuk berpendar. Trimmer kecil mengatur keluarannya antara 140 dan 200 V.

Sambungkan VIN dan GND ke catu 12 V-mu, dan HV ke resistor anoda tabung. Masukannya menarik arus lebih besar daripada yang diberikan keluarannya, karena pengubah menaikkan tegangan: daya yang masuk sama dengan daya yang keluar, ditambah sedikit yang hilang sebagai panas.

Ia hanya bisa memberi beberapa miliampere, tetapi itu sudah lebih dari cukup untuk sederet tabung.

**Keselamatan:** 170 V bisa memberi sengatan yang menyakitkan dan berbahaya, dan kapasitornya tetap bermuatan sebentar setelah kamu mematikannya. Di dunia nyata, jangan pernah menyentuh pin HV saat diberi daya.

Alat ini dipakai untuk memberi daya tabung nixie.
