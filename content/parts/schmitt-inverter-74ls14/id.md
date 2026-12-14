<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Chip **inverter Schmitt (74LS14)** berisi enam inverter dengan masukan Schmitt-trigger. Masing-masing berpindah pada tegangan yang lebih tinggi saat naik daripada saat turun, jadi ia mengabaikan goyangan kecil pada sinyal.

Ini chip 14 pin dengan takik penanda pin 1, pin 14 ke +5 V dan pin 7 ke ground. Ia termasuk keluarga TTL LS, atau low-power Schottky, dan butuh 5 V.

Dengan resistor dan kapasitor, ia membuat osilator sederhana, rangkaian yang berdetak hidup mati sendiri. Ia juga dipakai untuk debouncing, membersihkan sinyal yang bergetar dari tombol tekan.
