## title

Nyalakan bar graph

## summary

Bar graph LED adalah sepuluh LED dalam satu casing. Nyalakan beberapa untuk membuat pengukur level.

## complete

Empat dari sepuluh segmen menyala seperti pengukur di 40%. Setiap segmen adalah LED sendiri dengan resistor sendiri. Mikrokontroler atau rantai komparator bisa menyalakan lebih banyak atau lebih sedikit saat sinyal naik.

## step:add-bar

Pasang **bar graph LED** melintang di tengah papan. Sambungkan kesepuluh kaki di sisi **−** (pin 11 sampai 20) ke kabel hitam. Itu adalah katoda. Belum ada yang menyala.

## step:light-two

Pasang dua **resistor** dari kabel merah ke kaki segmen **1** dan **2** (pin 1 dan 2). Tekan **Jalankan**. Dua segmen menyala.

## step:light-four

Pasang dua **resistor** lagi untuk segmen **3** dan **4**. Tekan **Jalankan**. Empat segmen menyala, seperti pengukur di 40%.

## hint:needs-bar

Seret bar graph LED dari laci **Komponen** ke papan.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:cathode-not-to-minus

Sambungkan kaki katoda di sisi − (pin 11 sampai 20) ke kabel hitam.

## hint:needs-resistors

Kamu butuh dua resistor. Seret dari laci **Komponen**.

## hint:one-not-joined

Sebuah resistor harus sekolom dengan kaki segmen 1.

## hint:two-not-joined

Sebuah resistor harus sekolom dengan kaki segmen 2.

## hint:segment-current

Segmen belum mendapat arus yang aman.

## hint:dark

Tidak ada arus mengalir. Apakah setiap resistor menyambungkan + ke kaki segmen?

## hint:needs-four

Kamu butuh empat resistor semuanya.

## hint:three-not-joined

Sebuah resistor harus sekolom dengan kaki segmen 3.

## hint:four-not-joined

Sebuah resistor harus sekolom dengan kaki segmen 4.

## hint:more-current

Segmen baru belum mendapat arus yang aman.

## hint:more-dark

Ada segmen baru yang gelap. Apakah setiap resistor menyambungkan + ke kakinya?

## deeper:ten-leds

Segmen n punya anoda di pin n dan katoda di pin 21 − n, jadi pin-pinnya berurutan melingkar. Setiap segmen adalah LED terpisah, jadi masing-masing butuh resistor sendiri. 5 V dikurangi sekitar 2 V menyisakan 3 V, dan 3 V ÷ 220 Ω kira-kira 14 mA per segmen.
