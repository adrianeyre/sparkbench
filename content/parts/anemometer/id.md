<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Anemometer mangkuk** mengukur kecepatan angin. Tiga mangkuk pada sebuah poros berputar tertiup angin, dan magnet pada poros menutup saklar reed sekali setiap putaran. Saklar menutup sekali per detik untuk setiap 2,4 km/jam angin.

Ia punya dua kabel, A dan B: kedua ujung saklar. Sambungkan satu ke Pin papan yang diatur sebagai INPUT_PULLUP dan yang lain ke GND; Pin terbaca LOW selama saklar tertutup (di sini, selama setengah dari setiap putaran). Hitung tepi turunnya, sebaiknya dengan interrupt, selama beberapa detik: km/jam = jumlah penutupan per detik × 2,4.

Atur **Kecepatan angin** saat simulasi berjalan. Ia dipasang bersama penunjuk arah angin dan penakar hujan di stasiun cuaca.
