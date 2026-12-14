## title

Putar tombol untuk meredupkan

## summary

Rotary encoder berputar terus dengan klik di setiap langkah. Papan menghitung klik dan meredupkan LED.

## complete

Kamu memutar tombol tiga klik dan papan menghitung 3. Rotary encoder mengirim dua sinyal denyut, CLK dan DT. Urutan perubahannya memberi tahu papan ke arah mana kamu memutar, dan setiap klik adalah satu hitungan.

## step:add-encoder

Papan **mikrokontroler** dengan LED kuning ada di papan. Tambahkan **rotary encoder**. Sambungkan Pin CLK, DT, dan SW ke pin 2, 3, dan 4 papan. Sambungkan Pin **+** ke Pin 5V papan, dan Pin GND ke kabel hitam.

## step:turn-knob

Tekan **Jalankan** dan buka **Monitor Serial**. Putar tombol tiga klik. Papan mencetak "Brightness: 3" dan LED menyala lebih terang.

## tip:turn-knob

Tekan **Jalankan**. Buka **Monitor Serial**. Putar tombol tiga klik.

## hint:needs-encoder

Seret **rotary encoder** dari laci **Komponen** ke **Meja Kerja**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:clk-not-on-pin

CLK encoder harus tersambung ke pin 2 papan.

## hint:dt-not-on-pin

DT encoder harus tersambung ke pin 3 papan.

## hint:sw-not-on-pin

SW encoder harus tersambung ke pin 4 papan.

## hint:vcc-not-on-5v

Pin + encoder harus tersambung ke Pin 5V papan.

## hint:gnd-not-to-minus

Pin GND encoder harus tersambung ke kabel hitam.

## hint:turn-not-seen

Papan belum menghitung tiga klik. Tekan **Jalankan**, lalu pilih encoder dan putar tombolnya. Periksa kelima kabel.

## deeper:quadrature

Encoder punya dua saklar di dalam yang membuka dan menutup berbeda seperempat putaran. Putar ke satu arah dan CLK berubah sebelum DT. Putar ke arah lain dan DT berubah lebih dulu. Papan hanya perlu melihat mana yang datang lebih dulu. Itu disebut **kuadratur**. Tidak seperti potensiometer, encoder tidak punya penahan ujung dan tidak punya posisi tetap: ia hanya melaporkan seberapa jauh ia bergerak.
