## title

Pilih flip-flop JK

## summary

Dengan J dan K ditahan tinggi, flip-flop JK berbalik pada setiap tepi clock.

## complete

Setiap ketukan membalik LED: nyala, lalu padam, lalu nyala lagi. Dengan J dan K sama-sama tinggi, flip-flop JK berganti-ganti. 74HCT112 dan 74LS112 masing-masing memuat dua.

## step:add-chip

Sebuah **tombol tekan** siap bertindak sebagai clock. Tambahkan chip **flip-flop JK** melintang di celah tengah, di dekatnya. Yang mana saja boleh: 74HCT112 atau 74LS112.

## step:add-led

Tambahkan sebuah **resistor** 330 Ω dan sebuah **LED** merah dari keluaran Q ke sisi −. Tekan **Jalankan**. Ketuk tombol sekali dengan **Tekan dan tahan**. LED menyala. Ketuk lagi dan ia padam.

## hint:needs-chip

Seret chip flip-flop JK dari laci **Komponen** ke celah tengah.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:needs-led

Seret sebuah LED dari laci **Komponen**.

## hint:did-not-toggle

LED mati. Ketuk tombol clock sekali lalu lepaskan. Chip ini berbalik saat clock turun, yaitu ketika kamu melepas.

## deeper:toggle

Flip-flop JK punya dua masukan kontrol. J=1, K=0 membuat Q tinggi. J=0, K=1 membuatnya rendah. J=1, K=1 membuatnya **berganti**. Chip ini bereaksi ketika clock turun dari tinggi ke rendah.
