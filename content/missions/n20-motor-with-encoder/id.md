## title

Hitung putaran motor

## summary

TB6612FNG menjalankan motor gigi N20 kecil. Encoder-nya mengirim denyut, jadi papan bisa menghitung putaran dan mengetahui kecepatannya.

## complete

N20 berputar dan papan menghitung denyut encoder-nya. Tiga denyut membuat satu putaran motor, dan 300 membuat satu putaran poros, karena kotak gigi 100 banding 1. Papan mengubah hitungan itu menjadi rpm. Menghitung putaran adalah cara robot tahu seberapa jauh ia sudah melaju.

## step:add-driver

Tambahkan **driver TB6612FNG**. Pin AIN1, AIN2, PWMA, dan STBY-nya ke pin 7, 8, 5, dan 9 papan. Pin VM-nya di dekat kabel merah, VCC-nya ke 5V papan, dan Pin GND-nya di dekat kabel hitam.

## step:add-motor

Tambahkan **motor gigi N20 dengan encoder**. Kedua Pin motornya ke AO1 dan AO2 driver. Pin encoder C1 ke pin 2 papan. GND-nya di dekat kabel hitam dan daya encoder dari 5V papan. Tekan **Jalankan**: motor berputar dan Monitor Serial menampilkan rpm-nya.

## hint:needs-driver

Seret **driver TB6612FNG** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:ain1-not-on-pin

AIN1 driver harus satu kolom dengan pin 7 papan.

## hint:pwma-not-on-pin

PWMA driver harus satu kolom dengan pin 5 papan.

## hint:stby-not-on-pin

STBY driver harus satu kolom dengan pin 9 papan.

## hint:vm-not-to-plus

VM driver harus satu kolom dengan kabel merah.

## hint:gnd-not-to-minus

GND driver harus satu kolom dengan kabel hitam.

## hint:needs-motor

Seret **motor gigi N20 dengan encoder** dari laci **Komponen**.

## hint:motor-not-on-ao1

M1 motor harus satu kolom dengan AO1 driver.

## hint:encoder-not-on-pin

C1 encoder harus satu kolom dengan pin 2 papan.

## hint:motor-current

Motor belum mendapat arus yang tepat.

## hint:motor-still

Motor tidak berputar. Periksa STBY sudah tersambung: driver tertidur sampai STBY menjadi tinggi.

## deeper:standby-pin

TB6612FNG punya Pin siaga. Jika ditahan rendah, ia mematikan kedua motor untuk menghemat daya. Program menaikkan STBY untuk membangunkan driver, jadi kabel STBY yang hilang menghentikan motor.

## deeper:why-an-encoder

Motor tanpa encoder tetap berjalan, tetapi tidak ada yang tahu seberapa jauh ia berputar. Encoder membuat satu denyut untuk setiap bagian dari satu putaran. Hitung denyutnya dan kamu tahu putarannya. Dua kanal encoder juga memberi tahu ke arah mana ia berputar.
