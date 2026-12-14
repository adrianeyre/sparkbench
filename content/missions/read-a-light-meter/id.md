## title

Baca pengukur cahaya

## summary

Pengukur cahaya BH1750 memberi tahu papan seberapa terang cahaya, dalam lux, lewat dua kabel. Buat lampu tidur dengannya.

## complete

Pengukur cahayamu bekerja. BH1750 mengukur cahaya dan mengirim angka ke papan lewat I2C, memakai pin SDA dan SCL. Papan mencetak lux. Saat cahaya turun di bawah 50 lx, Program papan menyalakan LED, seperti lampu tidur.

## step:add-meter

Pasang pengukur cahaya **BH1750**. Pin VCC-nya ke pin **5V** papan dan pin GND-nya di dekat kabel hitam. SDA-nya ke **A4** papan dan SCL-nya ke **A5**. Papan sudah menjalankan Program-nya.

## step:read-light

Tekan **Jalankan**. Papan mencetak tingkat cahaya. Lalu pilih pengukur dan turunkan **Tingkat cahaya** ke 20 lx. LED menyala.

## tip:read-light

Tekan **Jalankan**, lalu pilih pengukur dan geser **Tingkat cahaya** ke bawah.

## hint:needs-meter

Seret **BH1750** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:vcc-not-to-5v

VCC pengukur harus sekolom dengan pin **5V** papan.

## hint:gnd-not-to-minus

GND pengukur harus sekolom dengan kabel hitam.

## hint:sda-not-on-a4

SDA pengukur harus sekolom dengan pin **A4** papan.

## hint:scl-not-on-a5

SCL pengukur harus sekolom dengan pin **A5** papan.

## hint:no-reading

Papan belum mencetak pembacaan cahaya. Tekan **Jalankan** dan periksa keempat kabel dari pengukur.

## hint:led-lit

Arus LED belum benar.

## hint:light-still-bright

LED gelap. Pilih pengukur dan turunkan **Tingkat cahaya** di bawah 50 lx saat Rangkaian berjalan.

## deeper:lux-scale

Lux mengukur seberapa banyak cahaya yang jatuh pada suatu permukaan. Ruangan gelap sekitar 1 lx, ruang tamu sekitar 100 lx, kantor sekitar 500 lx, dan matahari terik lebih dari 50 000 lx. LDR hanya memberi hambatan yang berubah, tetapi BH1750 memberi angka dalam satuan sungguhan, yang dihitung di dalam chip.
