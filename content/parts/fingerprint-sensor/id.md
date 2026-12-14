<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Pembaca sidik jari optik** memotret jari lewat prisma kaca dan mengubah guratannya menjadi templat yang bisa dicocokkan. Ia menyimpan sampai 127 templat di memorinya sendiri dan berbicara dengan papan lewat serial pada 57600 baud, dalam paket yang dikirim library Adafruit Fingerprint.

Kabelnya adalah V+ (3,6–6 V), TX, RX, GND, WAKEUP, dan 3.3VT. Silangkan jalur serialnya: TX papan ke RX pembaca, dan TX pembaca ke RX papan. WAKEUP menjadi tinggi selama ada jari di atas kaca. Di simulator ini, memorinya mulai dengan dua jari yang sudah terdaftar: A sebagai #1 dan B sebagai #2.

Pilih **Jari di atas kaca** saat simulasi berjalan: tanpa jari, A, B, atau C, orang asing sampai Program mendaftarkannya dengan membacanya dua kali dan menyimpan modelnya.
