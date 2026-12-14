## title

PTC memotong arus

## summary

Termistor PTC melakukan kebalikan dari NTC: hambatannya naik saat menghangat. Pakai untuk melindungi sebuah LED.

## complete

Pelindungmu bekerja. PTC yang dingin hanya 1 kΩ, jadi LED mengambil sekitar 5 mA. Saat PTC memanas hingga 100 °C, hambatannya naik hingga lebih dari 5 kΩ, dan arus turun menjadi sekitar 1 mA. Begitulah cara PTC melindungi rangkaian: panas lebih banyak berarti arus lebih sedikit, sehingga ia mendingin lagi.

## step:add-ptc

Tambahkan **termistor PTC**. Satu kakinya dekat kabel merah dan yang lain dekat resistor 470 Ω. Tekan **Jalankan**. PTC dingin, jadi LED menyala.

## step:heat-it

Pilih PTC dan naikkan **Suhu** ke 100 °C. Hambatannya naik, jadi arus LED turun di bawah 2 mA.

## tip:heat-it

Pilih termistor PTC, lalu geser **Suhu** ke atas selagi Rangkaian berjalan.

## hint:needs-ptc

Seret **termistor PTC** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:ptc-not-in-loop

PTC, resistor, dan LED harus membentuk satu loop dari kabel merah ke kabel hitam.

## hint:led-glow

Arus LED belum tepat.

## hint:led-dim

LED redup atau gelap. Periksa apakah PTC ada di dalam loop dan bukan sebuah Kabel.

## hint:led-weak

Arus LED belum cukup rendah.

## hint:ptc-still-cool

Arus masih tinggi. Pilih PTC dan naikkan **Suhu** ke 100 °C.

## deeper:ptc-fuse

Banyak komponen PTC adalah sekring reset. Arus berlebih memanaskannya, hambatannya melonjak, dan arus turun menjadi setetes. Saat gangguan hilang dan komponen mendingin, ia bekerja lagi. PTC simulasi di sini naik dari 1 kΩ pada 25 °C menjadi sekitar 5 kΩ pada 100 °C.
