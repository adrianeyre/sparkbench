## title

Bantalan sentuh pada keypad

## summary

MPR121 merasakan jari di dekat salah satu dari dua belas bantalan tanpa bagian yang bergerak. Papan mendaftar bantalan yang kamu sentuh.

## complete

Keypad sentuhmu bekerja. Chip MPR121 merasakan perubahan kecil pada setiap bantalan saat jari mendekat. Papan menanyakannya lewat I2C bantalan mana yang disentuh, mencetak nomor setiap bantalan, dan menyalakan LED selama ada bantalan yang disentuh.

## step:add-led

**Keypad sentuh (MPR121)** sudah ada di Meja Kerja, tersambung ke papan: VCC ke **3V3**, SDA ke **A4**, dan SCL ke **A5**. Pasang **LED** merah dan resistor 220 Ω untuk menunjukkan sentuhan. Resistor berjalan dari pin **D13** papan ke kaki panjang LED. Kaki pendek di dekat kabel hitam.

## step:touch-a-pad

Tekan **Jalankan**. Pilih keypad dan tekan **Bantalan sentuh 5**. Papan mencetak bahwa bantalan disentuh, dan LED menyala.

## tip:touch-a-pad

Tekan **Jalankan**, lalu pilih keypad dan tekan **Bantalan sentuh 5**.

## hint:needs-led

Seret **LED** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:keypad-sda-not-on-a4

Kabel SDA keypad harus sampai ke pin **A4** papan. Kabel itu sudah terpasang: jangan dipindahkan.

## hint:led-not-on-d13

Resistor dan LED harus membentuk rantai dari pin **D13** papan ke kabel hitam. Kaki panjang LED menghadap resistor.

## hint:no-touch

Papan belum melihat sentuhan. Tekan **Jalankan**, lalu tekan **Bantalan sentuh 5**.

## hint:led-lit

Arus LED belum benar.

## hint:no-touch-seen

LED gelap. Tekan **Jalankan**, pilih keypad dan tekan **Bantalan sentuh 5**.

## deeper:capacitive-touch

Jari di dekat bantalan menambahkan sedikit sekali kapasitansi padanya. MPR121 mengisi dan mengosongkan setiap bantalan berkali-kali per detik dan menyadari perubahannya. Tidak perlu menekan apa pun, dan bantalan bisa berada di balik lapisan plastik tipis.
