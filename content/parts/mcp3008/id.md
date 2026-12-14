<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP3008** adalah pengubah analog ke digital (ADC) dengan delapan masukan. Ia mengukur tegangan di salah satu kanalnya, CH0 sampai CH7, sebagai angka dari 0 sampai 1023, dengan 1023 sama dengan tegangan di pin VREF-nya. Ia mengirim angka itu ke papan lewat SPI. Dua kanal juga bisa dibaca berpasangan, untuk mengukur selisih di antara keduanya.

Ini chip 16 pin dengan takik di ujung pin 1. Delapan kanalnya berjajar di satu sisi. Di sisi lain ada dayanya (VDD dan VREF, lalu AGND dan DGND) dan empat pin SPI-nya: CLK, DOUT, DIN, dan CS. Pembacaan dimulai saat CS menjadi LOW dan bit mulai tiba di DIN. Jawabannya kembali lewat DOUT, satu bit per detak clock.

Chip ini memberi delapan masukan analog kepada papan yang tidak punya, seperti komputer ala Pi. Pakai untuk kenop, joystick, dan sensor cahaya atau suhu. Beri daya 3,3 V untuk papan 3,3 V, agar DOUT tidak pernah melebihi yang bisa diterima pin papan.
