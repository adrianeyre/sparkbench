<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**LM317** adalah regulator yang bisa kamu atur. Ia menjaga 1,25 V di antara kaki OUT dan ADJ-nya. Dua resistor menentukan tegangan yang kamu dapat.

Pasang R1, sekitar 240 Ω, dari OUT ke ADJ. Pasang R2 dari ADJ ke ground. Maka OUT adalah 1,25 V kali (1 + R2 / R1). Dengan R2 sebesar 720 Ω kamu mendapat 5 V.

Masukannya harus sekitar 2 V lebih tinggi daripada keluarannya. Kalau tidak, keluarannya melorot. Chip ini juga membatasi arusnya sampai sekitar 2 A. Kalau terlalu panas, ia menurunkan kerjanya sendiri sampai dingin.

Kakinya adalah ADJ, OUT, dan IN, yang bukan urutan kaki 7805. Kamu akan memakainya untuk catu daya meja yang bisa kamu naikkan dan turunkan.
