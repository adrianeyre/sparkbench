## title

Pilih sensor cahaya

## summary

LDR meloloskan lebih banyak arus makin terang cahayanya. Pakai LDR apa saja untuk membuat LED menyala di siang hari.

## complete

LDR-mu bekerja sebagai saklar cahaya. Dalam gelap hambatannya sangat tinggi, jadi hampir tidak ada arus yang sampai ke LED. Dalam cahaya terang hambatannya turun ke beberapa ratus ohm, dan LED menyala. GL5516 dan GL5539 melakukan tugas yang sama, tetapi GL5539 mulai dari hambatan yang lebih tinggi.

## step:add-ldr

Pasang sebuah **LDR**. Yang mana saja boleh: **Sensor cahaya (LDR)**, **LDR (GL5516)**, atau **LDR (GL5539)**. Satu kaki di dekat kabel merah dan yang lain di dekat resistor 330 Ω. Tekan **Jalankan**, lalu pilih LDR dan atur **Tingkat cahaya**-nya ke 1 lx, seolah-olah malam. LED tetap gelap.

## step:shine-light

Sekarang siang hari. Pilih LDR dan naikkan **Tingkat cahaya**-nya ke 1000 lx. LED menyala.

## tip:shine-light

Pilih LDR, lalu geser **Tingkat cahaya** ke atas saat Rangkaian berjalan.

## hint:needs-ldr

Seret sebuah **LDR** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:ldr-not-in-loop

LDR, resistor, dan LED harus membentuk satu lingkaran dari kabel merah ke kabel hitam. Letakkan satu kaki LDR di dekat kabel merah dan yang lain di dekat resistor.

## hint:led-dark

LED menyala, padahal seharusnya gelap. Pilih LDR dan atur **Tingkat cahaya** ke 1 lx.

## hint:too-bright

LED menyala, padahal seharusnya gelap. Pilih LDR dan atur **Tingkat cahaya** ke 1 lx.

## hint:led-lit

Arus LED belum benar.

## hint:still-dark

LED masih gelap. Pilih LDR dan naikkan **Tingkat cahaya** saat Rangkaian berjalan.

## deeper:ldr-curve

LDR adalah sepotong bahan yang hambatannya turun saat lebih banyak cahaya membebaskan lebih banyak pembawa muatan. Penurunannya tajam: cahaya sepuluh kali lebih banyak memangkas hambatan sekitar tiga sampai empat kali. GL5516 sekitar 7 kΩ pada 10 lx. GL5539 sekitar 50 kΩ pada 10 lx, jadi ia butuh lebih banyak cahaya sebelum LED menyala.
