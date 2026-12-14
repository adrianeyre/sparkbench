<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Penakar hujan ember jungkit** mengukur curah hujan. Corong meneteskan air hujan ke jungkat-jungkit kecil dengan ember di setiap sisinya. Saat satu ember terisi 0,2794 mm hujan, ia menjungkit, mengosongkan diri, dan membawa ember lain ke bawah corong, dan magnet di jungkitan itu menutup saklar reed sesaat.

Ia punya dua kabel, A dan B: kedua ujung saklar. Sambungkan satu ke Pin papan yang diatur sebagai INPUT_PULLUP dan yang lain ke GND, lalu hitung setiap pulsa LOW yang pendek, sebaiknya dengan interrupt: curah hujan dalam mm = jumlah jungkitan × 0,2794.

Atur **Curah hujan** dalam mm/jam saat simulasi berjalan; hujan lebat adalah 10 mm/jam atau lebih.
