## title

Bingkai di OLED besar

## summary

OLED 1,3 inci terlihat seperti yang kecil, tetapi chip di dalamnya berbeda. Sambungkan dan gambar sebuah bingkai, lingkaran, dan label.

## complete

Gambarnya ada di tengah. Layarnya punya chip SH1106, jadi Program memakai pustaka SH1106. Pustaka yang lebih lama akan menggambar gambar yang sama sedikit bergeser ke satu sisi.

## step:add-oled

Papan ini punya Program **C** yang menggambar bingkai dan lingkaran. Pilih papan untuk membacanya.

Tambahkan **Layar OLED 1,3" (SH1106)**. Sambungkan **GND** ke **GND**, **VCC** ke **5V**, **SDA** ke **A4** dan **SCL** ke **A5**.

## step:run-it

Tekan **Jalankan**. Bingkai pas dengan layar, dengan lingkaran dan kata **SH1106** di tengah.

## tip:run-it

Tekan **Jalankan** dan perhatikan OLED-nya.

## hint:needs-oled

Seret **Layar OLED 1,3" (SH1106)** dari laci **Komponen**.

## hint:oled-not-wired

OLED butuh empat kabel: **GND** ke **GND**, **VCC** ke **5V**, **SDA** ke **A4**, dan **SCL** ke **A5**.

## hint:oled-blank

Layar belum menampilkan label. Periksa apakah **SDA** dan **SCL** tertukar, lalu tekan **Jalankan**.

## deeper:chips

Chip SSD1306 punya 128 kolom memori. SH1106 punya 132, dan layar menampilkan 128 kolom di tengah. Program untuk chip yang salah mulai dua kolom terlalu awal, jadi gambarnya bergeser. Itu sebabnya Program menyebutkan nama chipnya.
