## title

Gerakkan stepper bergigi

## summary

Stepper 28BYJ-48 kecil butuh arus lebih besar daripada yang diberikan pin papan. Papan driver ULN2003 menggerakkannya untukmu.

## complete

Steppermu berputar satu putaran penuh, lalu setengah putaran kembali. Papan mengirim empat pin dalam suatu pola. Driver ULN2003 menguatkan masing-masingnya, sehingga kumparan motor mendapat arus yang cukup. Keempat LED di driver menyala bergantian saat motor melangkah. Roda gigi di dalam motor mengubah 2048 langkah menjadi satu putaran poros.

## step:add-driver

Pasang papan **driver ULN2003**. Pin IN1 sampai IN4-nya menuju pin 8, 9, 10, dan 11 papan. Pin VCC-nya di dekat kabel merah dan pin GND-nya di dekat kabel hitam.

## step:add-motor

Pasang **stepper 28BYJ-48**. Keempat kabel kumparannya menuju empat pin keluaran driver: biru, merah muda, kuning, dan oranye. Kabel merahnya menuju rel +. Tekan **Jalankan**: motor berputar satu putaran, lalu setengah putaran kembali.

## hint:needs-driver

Seret **driver ULN2003** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:in1-not-on-pin

IN1 driver harus sekolom dengan pin 8 papan.

## hint:in4-not-on-pin

IN4 driver harus sekolom dengan pin 11 papan.

## hint:vcc-not-to-plus

VCC driver harus sekolom dengan kabel merah.

## hint:gnd-not-to-minus

GND driver harus sekolom dengan kabel hitam.

## hint:needs-motor

Seret **stepper 28BYJ-48** dari laci **Komponen**.

## hint:red-not-to-plus

Kabel merah motor harus tersambung ke rel +.

## hint:blue-not-on-driver

Kabel biru motor harus sekolom dengan OUT4 driver.

## hint:orange-not-on-driver

Kabel oranye motor harus sekolom dengan OUT1 driver.

## hint:program-silent

Tekan **Jalankan** dan tunggu sebentar sampai papan memulai Program-nya.

## deeper:why-a-driver

Setiap kumparan motor ini menarik sekitar 100 mA. Pin papan memberi sekitar 20 mA, jadi tidak bisa melakukannya sendiri. ULN2003 berisi tujuh sakelar transistor Darlington. Masing-masing membiarkan arus pin yang kecil mengendalikan arus kumparan yang besar. LED kecil di papan menunjukkan kumparan mana yang menyala.

## deeper:gearing

Stepper butuh 32 langkah untuk berputar sekali. Girboks di dalamnya memperlambatnya 64 kali. Jadi poros butuh 2048 langkah untuk satu putaran. Ia berputar pelan, tetapi dengan tenaga yang besar.
