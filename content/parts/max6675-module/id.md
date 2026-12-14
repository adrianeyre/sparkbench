<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX6675** membaca **termokopel tipe K**: dua logam berbeda yang dilas bersama di ujungnya, yang menghasilkan tegangan kecil, sekitar 41 µV per derajat. Chip menguatkannya, mengoreksi suhu terminalnya sendiri, dan mengubahnya menjadi angka dari **0 sampai 1023,75 °C** dalam seperempat derajat.

Ia hanya mengirim, lewat SPI: papan menarik **CS** ke rendah dan meng-clock 16 bit keluar dari **SO** dengan **SCK**. Bit 2 menyala saat termokopel terbuka, tercabut, atau rusak, dan pustaka lalu membaca NaN. Pembacaan baru siap setiap 0,22 s.

Termokopel mengukur di tempat sensor lain meleleh: oven, tungku, pengasap makanan, solder, dan nozel printer 3D.
