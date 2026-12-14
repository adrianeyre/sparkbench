## title

Sapukan servo hobi

## summary

Servo hobi berputar ke suatu sudut. MG90S kecil atau MG996R besar melakukan pekerjaan yang sama dari satu kabel sinyal.

## complete

Servo berayun ke 0° lalu ke 180°. Papan mengirim denyut setiap 20 ms, dan lebar denyut menentukan sudutnya. Servo kecil seperti MG90S dan yang kuat seperti MG996R memakai tiga kabel yang sama. Yang besar hanya menarik lebih banyak arus.

## step:add-servo

Tambahkan **servo hobi**. **Servo mikro MG90S** adalah awal yang bagus; **servo gir logam MG996R** atau **servo** biasa juga bisa. Kaki sinyalnya ke pin 9 papan. Kaki dayanya di dekat kabel merah dan kaki groundnya di dekat kabel hitam.

## step:run-it

Tekan **Jalankan**. Servo berayun dari ujung ke ujung, sekali per detik. Pilih servo untuk melihat arus yang diambilnya.

## tip:run-it

Tekan **Jalankan**. Servo berayun ke 0°, menunggu, lalu berayun ke 180°.

## hint:needs-servo

Seret **servo hobi**, seperti servo mikro MG90S, dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:signal-not-on-pin

Kaki sinyal servo harus satu kolom dengan pin 9 papan.

## hint:power-not-to-plus

Kaki daya servo harus satu kolom dengan kabel merah.

## hint:ground-not-to-minus

Kaki ground servo harus satu kolom dengan kabel hitam.

## hint:servo-current

Servo belum menarik arus yang tepat.

## hint:servo-still

Servo tidak mendapat daya. Periksa ketiga kakinya.

## hint:program-silent

Tekan **Jalankan** dan tunggu sebentar sampai Program mencapai ujung yang jauh.

## deeper:pulse-width

Servo hobi menunggu denyut setiap 20 ms. Denyut 0,6 ms berarti 0°, 1,5 ms berarti tengah, dan 2,4 ms berarti 180°. Di dalam, motor kecil berputar sampai sensor menyatakan sudut itu tercapai.

## deeper:big-and-small

MG90S adalah servo kecil dengan gir plastik atau logam. MG996R lebih besar dan lebih kuat. Servo besar bisa mengambil lebih dari satu ampere saat mendorong keras, jadi beri catu daya sendiri dan jangan Pin 5 V papan.
