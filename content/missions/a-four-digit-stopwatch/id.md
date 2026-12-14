## title

Stopwatch empat digit

## summary

Hitung menit dan detik pada tampilan empat digit, dengan titik dua di tengahnya. Hanya ada dua kabel sinyal.

## complete

Stopwatch-nya menghitung. Dua kabel itu mirip I2C, tetapi bukan: chip TM1637 punya sinyal sederhananya sendiri, jadi dua pin mana pun di papan bisa dipakai.

## step:add-display

Papan ini punya Program **C** yang menghitung detik sejak mulai. Pilih papan untuk membacanya.

Tambahkan **tampilan 4 digit TM1637**. Sambungkan **GND** ke **GND**, **VCC** ke **5V**, **CLK** ke **D2** dan **DIO** ke **D3**.

## step:run-it

Tekan **Jalankan**. Angka-angkanya menghitung naik, dengan titik dua di antara menit dan detik.

## tip:run-it

Tekan **Jalankan** dan perhatikan angkanya.

## hint:needs-display

Seret **tampilan 4 digit TM1637** dari laci **Komponen**.

## hint:display-not-wired

Tampilan butuh empat kabel: **GND** ke **GND**, **VCC** ke **5V**, **CLK** ke **D2** dan **DIO** ke **D3**.

## hint:display-dark

Tampilannya gelap. Periksa apakah **CLK** dan **DIO** tertukar, lalu tekan **Jalankan**.

## deeper:segments

Setiap digit terdiri dari tujuh segmen, ditambah satu titik. Chip itu menjaga semua segmen tetap menyala untukmu, satu digit pada satu waktu, sangat cepat. Papan hanya sesekali mengirim angka. Titik dua hanyalah satu segmen lagi, yang dinyalakan oleh satu bit dalam angka itu.
