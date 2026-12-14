## title

Hitung warna dengan TCS3200

## summary

TCS3200 mengubah tiap warna cahaya menjadi aliran denyut. Sebuah papan mengukur waktunya dan menyalakan LED warna terkuat.

## complete

Sensor warnamu bekerja. TCS3200 punya empat filter warna. Papan memilih satu dengan pin S2 dan S3 lalu mengukur berapa lama OUT tetap rendah. Denyut yang lebih pendek berarti lebih banyak warna itu. Papan menyalakan LED merah, hijau, atau biru untuk warna yang terkuat.

## step:add-sensor

Tambahkan **Sensor warna TCS3200**. Pin S0, S1, S2, dan S3 miliknya ke pin papan **D4**, **D5**, **D6**, dan **D7**. OUT ke **D8**. VCC ke pin **5V** papan dan GND di dekat kabel hitam.

## step:show-red

Tekan **Jalankan**. Papan mencetak panjang denyut untuk setiap warna. Lalu pilih sensor dan pilih preset **Tomat matang** untuk **Warna**-nya. LED merah menyala.

## tip:show-red

Tekan **Jalankan**, lalu pilih sensor dan pilih preset **Tomat matang** untuk **Warna**.

## hint:needs-sensor

Seret **Sensor warna TCS3200** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepas kabel yang menyambungkannya.

## hint:vcc-not-to-5v

VCC sensor harus satu kolom dengan pin **5V** papan.

## hint:gnd-not-to-minus

GND sensor harus satu kolom dengan kabel hitam.

## hint:s0-not-on-d4

S0 sensor harus satu kolom dengan pin **D4** papan.

## hint:s3-not-on-d7

S3 sensor harus satu kolom dengan pin **D7** papan.

## hint:out-not-on-d8

OUT sensor harus satu kolom dengan pin **D8** papan.

## hint:no-reading

Papan belum mencetak pembacaan warna. Tekan **Jalankan** dan periksa kabel dari sensor.

## hint:red-lit

Arus LED merah belum benar.

## hint:colour-not-red

LED merah gelap. Pilih sensor dan pilih preset **Tomat matang** untuk **Warna** saat Rangkaian berjalan.

## deeper:pulse-timing

TCS3200 mengubah cahaya menjadi gelombang persegi. Makin banyak cahaya warna yang dipilih, makin cepat gelombangnya. Pin S0 dan S1 menurunkan skala gelombang agar papan bisa mengikutinya. Papan mengukur berapa lama OUT tetap rendah: denyut pendek berarti gelombang cepat, dan gelombang cepat berarti warna kuat.
