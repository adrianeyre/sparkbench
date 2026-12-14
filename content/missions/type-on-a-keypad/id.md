## title

Mengetik di keypad

## summary

Keypad 4×4 adalah enam belas tombol dalam sebuah kisi. Sebuah papan memindai baris dan kolom untuk menemukan tombol yang kamu tekan.

## complete

Papan melihat tombolmu dan mencetak tulisannya. Keypad 4×4 punya 8 kabel, bukan 16. Setiap tombol menghubungkan satu kabel baris dengan satu kabel kolom. Papan menarik kolom ke rendah satu per satu dan mencari baris yang ikut menjadi rendah bersamanya.

## step:start-board

Sebuah papan **mikrokontroler**, sebuah **keypad 4×4**, dan sebuah LED hijau sudah terpasang. Tekan **Jalankan** dan buka **Monitor Serial**. Papan berkata “Press a key.”

## step:press-key

Pilih **keypad** dan tekan tombol **5**. Papan mencetak “Key: 5”.

## tip:start-board

Tekan **Jalankan** dan buka **Monitor Serial**.

## tip:press-key

Pilih keypad dan tekan tombol 5.

## hint:needs-keypad

Keypad-nya belum ada. Seret **keypad 4×4** dari laci **Komponen** ke meja kerja dan sambungkan ke papan.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:program-silent

Tekan **Jalankan** dan tunggu sebentar sampai papan memulai Programnya.

## hint:key-not-seen

Papan belum melihat tombolnya. Tekan **Jalankan**, lalu pilih keypad dan tekan tombol **5**. Periksa kedelapan kabelnya.

## deeper:scanning

Enam belas tombol pada enam belas pin akan menghabiskan papan kecil. Sebuah kisi hanya butuh baris ditambah kolom: 4 + 4 = 8 pin. Pustaka Keypad menurunkan satu kolom ke rendah pada satu waktu. Jika sebuah baris juga terbaca rendah, tombol di tempat mereka bersilangan sedang ditekan. Keypad 3×4, seperti di telepon, memakai trik yang sama dengan 7 kabel.
