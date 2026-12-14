<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Pencacah Geiger** menghitung radiasi pengion. Tabung Geiger–Müller kacanya yang panjang diisi gas dengan tegangan 400 V: setiap partikel yang melewatinya membuat longsoran arus yang mungil, yang diubah papan menjadi bunyi klik di buzzer-nya, kedipan LED-nya, dan pulsa di keluarannya.

Header tiga pinnya berisi GND, 5V, dan VIN. Walaupun namanya begitu, VIN adalah keluarannya: dengan pull-up, ia turun ke rendah selama sekitar 100 µs untuk setiap cacahan. Sambungkan ke Pin papan dan hitung tepi turunnya dengan interrupt. Cacahan datang secara acak: sekitar 151,5 per menit untuk setiap µSv/jam, jadi radiasi latar (sekitar 0,1 µSv/jam) memberi sekitar 15 per menit.

Atur **Tingkat radiasi** dalam µSv/jam saat simulasi berjalan.
