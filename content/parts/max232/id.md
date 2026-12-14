<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX232** adalah chip yang membuat papan bisa berbicara dengan port serial RS-232 lama. Jalur serial papan bernilai 0 V dan 5 V. Jalur RS-232 berayun dari sekitar −8 V sampai +8 V, dan terbalik: saat diam nilainya −8 V.

Chip ini membuat tegangan tinggi itu dari 5 V. Ia memakai empat kapasitor 1 µF sebagai charge pump. Pasang pada C1+ dan C1−, C2+ dan C2−, V+ dan V−.

T1IN menerima TX papan, dan T1OUT mengirimkannya keluar sebagai RS-232. R1IN menerima jalur RS-232, dan R1OUT memberikannya ke RX papan.

Dua chip MAX232 yang saling berhadapan membuat dua papan bisa berbicara lewat kabel panjang.
