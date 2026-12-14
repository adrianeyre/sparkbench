<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Penunjuk arah angin** memberi tahu ke mana angin bertiup. Ekornya memutar magnet di atas delapan saklar reed, masing-masing dengan resistornya sendiri; di antara dua saklar, keduanya menutup, jadi ia punya 16 posisi, masing-masing dengan hambatannya sendiri, dari 688 Ω sampai 120 kΩ.

Ia punya dua kabel, A dan B. Pasang resistor 10 kΩ dari satu kabel ke 5 V dan sambungkan kabel lain ke GND, lalu baca titik tengahnya di Pin analog: setiap arah memberi tegangannya sendiri. Cocokkan bacaan dengan nilai terdekat di tabel 16 arah (utara 33 kΩ, timur 1 kΩ, selatan 3,9 kΩ, barat 120 kΩ).

Atur **Arah angin** dalam langkah 22,5° saat simulasi berjalan; ia melompat ke arah terdekat dari 16 arahnya.
