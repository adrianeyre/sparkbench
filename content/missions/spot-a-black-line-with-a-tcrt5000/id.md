## title

Temukan garis hitam dengan TCRT5000

## summary

TCRT5000 menyinarkan inframerah ke tanah dan memantau apa yang memantul kembali. Garis hitam mengirim lebih sedikit kembali.

## complete

Pendeteksi garismu bekerja. TCRT5000 punya LED inframerah dan fototransistor berdampingan. Tanah putih memantulkan banyak cahaya kembali, jadi fototransistor menghantar dan LED tetap mati. Garis hitam memantulkan sedikit, fototransistor berhenti, dan transistor NPN menyalakan LED.

## step:add-sensor

Tambahkan **sensor pantul TCRT5000**. Kaki A-nya ke resistor 220 Ω dan kaki K-nya dekat kabel hitam. Kaki C-nya ke resistor pull-up 10 kΩ dan kaki E-nya dekat kabel hitam. Tekan **Jalankan**. Tanahnya putih, jadi LED tetap gelap.

## step:cross-the-line

Pilih sensor dan geser **Permukaan di bawah** turun ke 5, hampir hitam. Sedikit cahaya yang memantul kembali, dan LED menyala.

## tip:cross-the-line

Pilih sensor, lalu geser **Permukaan di bawah** turun selagi Rangkaian berjalan.

## hint:needs-sensor

Seret **sensor pantul TCRT5000** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:k-not-to-minus

Kaki K sensor harus berbagi kolom dengan kabel hitam.

## hint:e-not-to-minus

Kaki E sensor harus berbagi kolom dengan kabel hitam.

## hint:sensor-not-in-loop

Kaki-kaki sensor harus bertemu dengan resistor: A ke resistor 220 Ω dan C ke yang 10 kΩ.

## hint:led-dark

LED menyala, padahal tanahnya putih. Periksa kaki-kaki sensor.

## hint:led-lit-early

LED menyala, padahal tanahnya putih. Periksa kaki-kaki sensor.

## hint:led-lit

Arus LED belum tepat.

## hint:surface-still-white

LED masih gelap. Pilih sensor dan geser **Permukaan di bawah** turun ke arah hitam.

## deeper:distance-matters

Sensor bekerja paling baik pada jarak sekitar 2 atau 3 mm dari permukaan. Angkat lebih tinggi dan cahaya yang kembali makin sedikit, bahkan dari kertas putih. Itulah sebabnya robot pengikut garis memasang sensor rendah, tepat di atas tanah.
