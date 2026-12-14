<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Papan ala XIAO** adalah papan 3,3 V seukuran ibu jari yang dibuat di sekitar SAMD21, sebuah chip ARM. Ia punya 11 pin, D0 sampai D10, di sepanjang dua tepinya, dengan setengah lubang agar bisa juga disolder datar ke papan lain.

Pin A0 (D0) adalah **DAC**: analogWrite padanya memberi tegangan sungguhan dari 0 sampai 3,3 V. Semua pin lainnya bisa membaca tegangan analog, dan sebagian besar bisa melakukan PWM.

Ia menjalankan C atau MicroPython, yang menamai pin-pinnya A0_D0 sampai A10_D10. LED pengguna kuningnya menyala saat pinnya LOW. Pin-pinnya hanya menerima 3,3 V.
