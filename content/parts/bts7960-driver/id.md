<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Papan **BTS7960** adalah H-bridge besar untuk satu motor DC besar. Ia bisa menangani sampai 43 A dan 27 V, jadi ia punya heatsink.

Buat R_EN dan L_EN tinggi untuk menyalakannya. Kirim PWM ke RPWM untuk berputar ke satu arah, dengan LPWM rendah. Kirim PWM ke LPWM untuk berputar ke arah lain.

VCC adalah catu logika 5 V dari papan. B+ dan B− menerima baterai motor. M+ dan M− menuju motor.

Tanpa 5 V pada VCC, papan ini sama sekali tidak berbuat apa-apa.
