## title

Balik arah motor gearbox

## summary

Chip H-bridge, seperti SN754410 atau L293D, membuat motor bisa berputar ke dua arah. Dua sakelar memilih maju atau mundur.

## complete

Chip menukar dua sambungan motor untukmu. Satu sakelar mengalirkan arus melalui motor ke satu arah, dan yang lain ke arah sebaliknya. Chip H-bridge seperti SN754410 atau L293D adalah cara kebanyakan mobil mainan dan robot berjalan mundur.

## step:add-driver

Pasang **chip driver H-bridge**. **SN754410** adalah awal yang bagus; **L293D** sama di dalamnya. Letakkan melintang di celah tengah. Pin 1, 8, dan 16-nya di dekat kabel merah dan pin 4-nya di dekat kabel hitam. Pin 2 dan 7 menuju dua sakelar.

## step:add-motor

Pasang **motor gearbox** di antara pin 3 dan 6 chip. Tekan **Jalankan**, pilih sakelar kiri dan centang **Saklar nyala**: motor berputar maju.

## step:go-backwards

Matikan sakelar kiri. Pilih sakelar kanan dan centang **Saklar nyala**. Arus melalui motor mengalir ke arah sebaliknya, jadi ia berputar mundur.

## tip:go-backwards

Matikan sakelar kiri, lalu pilih sakelar kanan dan centang **Saklar nyala**.

## hint:needs-driver

Seret **SN754410** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:enable-not-high

Pin 1 (pin enable) harus sekolom dengan kabel merah.

## hint:power-not-high

Pin 16 harus sekolom dengan kabel merah.

## hint:ground-not-low

Pin 4 harus sekolom dengan kabel hitam.

## hint:input-not-on-button

Pin 2 harus sekolom dengan sakelar kiri.

## hint:needs-motor

Seret **motor gearbox** dari laci **Komponen**.

## hint:motor-not-on-out1

Kaki + motor harus sekolom dengan pin 3 chip.

## hint:motor-not-on-out2

Kaki − motor harus sekolom dengan pin 6 chip.

## hint:forward-current

Motor belum mendapat arus yang tepat.

## hint:motor-still

Motor tidak berputar. Pilih sakelar kiri dan centang **Saklar nyala**.

## hint:backward-volts

Motor belum berputar mundur.

## hint:wrong-way

Motor masih berputar maju. Matikan yang kiri dan nyalakan yang kanan.

## deeper:the-h

Chip punya empat sakelar di sekeliling motor, digambar seperti huruf H. Tutup yang kiri atas dan kanan bawah dan arus mengalir satu arah melalui motor. Tutup pasangan lainnya dan arus mengalir ke arah sebaliknya.

## deeper:two-chips

L293D dan SN754410 punya pin yang sama. SN754410 menangani arus sedikit lebih besar dan kehilangan sedikit lebih sedikit tegangan. Jadi kamu bisa menukar yang satu dengan yang lain.
