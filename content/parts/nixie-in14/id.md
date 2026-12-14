<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Tabung nixie** adalah tabung kaca berisi gas neon. Di dalamnya, sepuluh katoda logam tipis, masing-masing dibengkokkan membentuk angka dari 0 sampai 9, ditumpuk satu di belakang yang lain, dengan anoda kasa halus di sekelilingnya. Tabung ini juga punya dua titik desimal mungil.

Beri sekitar **170 V** ke anoda lewat sebuah resistor (10 sampai 15 kΩ), lalu tarik satu katoda turun ke 0 V: gas di sekitar katoda itu berpendar jingga, berbentuk angkanya. Pendarnya butuh sekitar 140 V, dan resistor mengatur arus sekitar 2,5 mA. Tanpa resistor, arusnya tak terkendali dan membakar katodanya.

Papan tidak bisa menyaklar 170 V dengan pinnya sendiri. Jam sungguhan memakai chip driver atau transistor tegangan tinggi untuk menarik setiap katoda ke rendah.

**Keselamatan:** 170 V bisa memberi sengatan yang menyakitkan dan berbahaya. Di dunia nyata, jangan pernah menyentuh anoda atau kaki tabung saat diberi daya.

Tabung ini dipakai untuk jam retro yang berpendar hangat.
