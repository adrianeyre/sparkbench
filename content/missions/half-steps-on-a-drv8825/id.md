## title

Setengah langkah dengan DRV8825

## summary

DRV8825 bisa mengambil langkah lebih kecil kalau pin M0-nya kamu hubungkan ke high. Sambungkan ke 5 V dan hitung putarannya.

## complete

M0 high membuat DRV8825 masuk mode setengah langkah: 400 langkah membentuk satu putaran. Motor jadi lebih mulus, dan program menghitung putaran di Monitor Serial. DRV8825 membuat catu logikanya sendiri dari 12 V motor, jadi ia tidak butuh kabel VDD.

## step:add-driver

Tambahkan **driver DRV8825**. Pin STEP dan DIR-nya ke pin 3 dan 4 papan. Pin VMOT-nya ke kabel merah dan pin GND-nya ke kabel hitam. Keempat pin kumparannya ke NEMA 17.

## step:join-m0

Tambahkan Kabel dari pin **M0** driver ke pin **5V** papan. Tekan **Jalankan**: Monitor Serial menghitung putaran, dan motor mengambil setengah langkah.

## hint:needs-driver

Seret **driver DRV8825** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:step-not-on-pin

STEP driver harus satu kolom dengan pin 3 papan.

## hint:dir-not-on-pin

DIR driver harus satu kolom dengan pin 4 papan.

## hint:vmot-not-to-plus

VMOT driver harus satu kolom dengan kabel merah.

## hint:gnd-not-to-minus

GND driver harus satu kolom dengan kabel hitam.

## hint:m0-not-high

M0 driver harus disambungkan dengan Kabel ke pin 5V papan.

## hint:motor-current

Motor belum mendapat arus yang tepat.

## hint:motor-still

Tidak ada arus yang sampai ke motor. Periksa bahwa keempat pin kumparan bertemu dengan NEMA 17.

## hint:no-turns

Hitungan putaran belum mencapai 1. Jalankan sedikit lebih lama.

## deeper:m-pins

Tiga pin M0, M1, dan M2 memilih ukuran langkah. Semua low berarti langkah penuh. M0 high berarti setengah langkah. Lebih banyak pin high memberi seperempat, seperdelapan, seperenam belas, dan sepertiga puluh dua langkah. Setiap kali dibagi dua, jumlah langkah untuk satu putaran jadi dua kali lipat.
