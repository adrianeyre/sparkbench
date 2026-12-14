<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**JSN-SR04T** adalah sensor jarak ultrasonik tahan air. Transduser tertutup di ujung kabel 2,5 m mengirim semburan suara dan mendengarkan gemanya dengan transduser yang sama; papan kendali mengukur waktunya. Ia memakai pin yang sama dengan HC-SR04: pulsa 10 µs pada **Trig** memulai pengukuran, dan **Echo** tetap tinggi selama perjalanan pulang-pergi suara.

Papan kendalinya punya empat pin: 5V, Trig, Echo, dan GND, dan bekerja dari 3 V sampai 5,5 V. Ia mengukur dari sekitar **25 cm sampai 4,5 m**. Jika lebih dekat dari 25 cm, transdusernya masih bergetar dari semburannya sendiri, jadi ia tidak bisa mendengar gemanya: inilah zona butanya.

Cocok untuk ketinggian air di tangki, sensor parkir mobil, dan robot luar ruangan. Pada robot di Arena, ia mengukur jarak sebenarnya di depannya.
