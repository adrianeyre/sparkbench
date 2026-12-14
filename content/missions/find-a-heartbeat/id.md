## title

Temukan detak jantung

## summary

MAX30102 menyinari ujung jari dan mengamati cahaya meredup di setiap detak jantung. Sebuah papan menghitung detaknya.

## complete

Monitor detak jantungmu bekerja. Darah menyerap lebih banyak cahaya setiap kali jantung mendorongnya lewat jarimu. MAX30102 mengirim pembacaan cahaya ke papan lewat I2C. Papan menemukan lekukannya, mengukur jeda di antaranya, dan mencetak detak per menit.

## step:add-sensor

Tambahkan **sensor detak jantung MAX30102**. VIN-nya ke pin **5V** papan dan GND-nya ke kabel hitam. SDA-nya ke **A4** dan SCL-nya ke **A5**.

## step:put-a-finger-on

Tekan **Jalankan** dan buka **Monitor Serial**. Pilih sensor dan nyalakan **Jari di sensor**. Setelah beberapa detak, papan mencetak detak per menit.

## tip:put-a-finger-on

Tekan **Jalankan**, lalu pilih sensor dan nyalakan **Jari di sensor**.

## hint:needs-sensor

Seret **sensor detak jantung MAX30102** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:vin-not-to-5v

VIN sensor harus satu kolom dengan pin **5V** papan.

## hint:gnd-not-to-minus

GND sensor harus satu kolom dengan kabel hitam.

## hint:sda-not-on-a4

SDA sensor harus satu kolom dengan pin **A4** papan.

## hint:scl-not-on-a5

SCL sensor harus satu kolom dengan pin **A5** papan.

## hint:no-beats

Papan belum menemukan detak. Tekan **Jalankan**, nyalakan **Jari di sensor**, dan tunggu beberapa detik.

## deeper:red-and-infrared

MAX30102 punya LED merah dan LED inframerah. Darah yang membawa oksigen menyerapnya secara berbeda. Membandingkan dua pembacaan itu bisa menunjukkan berapa banyak oksigen yang dibawa darah. Misi ini hanya menghitung detak dari cahaya inframerah.
