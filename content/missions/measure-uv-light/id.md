## title

Ukur cahaya UV

## summary

VEML6070 mengukur cahaya ultraviolet, jenis yang membakar kulit. Sebuah papan membacanya lewat I2C.

## complete

Pengukur UV-mu bekerja. VEML6070 mengirim sebuah angka ke papan lewat I2C. Makin besar indeks UV, makin besar angkanya. Modul ini tidak punya resistor pull-up sendiri, jadi dua resistor 4,7 kΩ menjaga SDA dan SCL tetap tinggi.

## step:add-uv

Tambahkan **Sensor UV (VEML6070)**. VIN ke pin **5V** papan dan GND di dekat kabel hitam. SDA ke **A4** dan SCL ke **A5**, di dekat kedua resistor 4,7 kΩ.

## step:read-uv

Tekan **Jalankan** dan buka **Monitor Serial**. Papan mencetak tingkat cahaya UV. Lalu pilih sensor dan naikkan **Indeks UV** ke 11. Tingkatnya naik.

## tip:read-uv

Tekan **Jalankan**, lalu pilih sensor dan naikkan **Indeks UV**.

## hint:needs-uv

Seret **Sensor UV (VEML6070)** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepas kabel yang menyambungkannya.

## hint:vin-not-to-5v

VIN sensor harus satu kolom dengan pin **5V** papan.

## hint:gnd-not-to-minus

GND sensor harus satu kolom dengan kabel hitam.

## hint:sda-not-on-a4

SDA sensor harus satu kolom dengan pin **A4** papan.

## hint:scl-not-on-a5

SCL sensor harus satu kolom dengan pin **A5** papan.

## hint:no-reading

Papan belum mencetak pembacaan UV. Tekan **Jalankan** dan periksa kabel dari sensor.

## hint:uv-not-raised

Tingkatnya belum naik. Pilih sensor dan naikkan **Indeks UV** ke 11 saat Rangkaian berjalan.

## deeper:uv-index

Indeks UV berkisar dari 0 sampai 11 atau lebih. Sampai 2 itu rendah. Dari 3 sampai 5 itu sedang: pakai tabir surya. Dari 8 sampai 10 itu sangat tinggi. Sensor hanya melihat cahaya UV, jadi jendela yang menghalangi UV menyembunyikan matahari darinya.
