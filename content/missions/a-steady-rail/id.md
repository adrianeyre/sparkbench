## title

Rel yang stabil

## summary

Regulator mengubah tegangan tinggi yang naik-turun menjadi tegangan lebih rendah yang stabil. Buat sebuah rel dari catu daya 18 V.

## complete

Regulator menurunkan 18 V menjadi tegangan lebih rendah yang stabil, dan LED menyala darinya. 7805 memberi 5 V, 7812 memberi 12 V, dan AMS1117 memberi 3,3 V. Kelebihan tegangan berubah menjadi panas di dalam regulator. Kedua kapasitor menghaluskan gelombangnya.

## step:add-regulator

Catu daya memberi 18 V. Tambahkan sebuah **regulator**. Yang mana saja boleh, seperti **7805**, **7812**, atau **AMS1117**. Sambungkan kaki **IN**-nya ke rel + dan kaki **GND**-nya ke rel −. Biarkan **OUT** bebas.

## step:add-lamp

Tambahkan sebuah **resistor** dan sebuah **LED merah** setelah kaki **OUT**. Atur resistor ke 1 kΩ. Letakkan kaki pendek LED di rel −. Tekan **Jalankan**. LED menyala, dan keluarannya jauh di bawah 18 V.

## step:add-capacitors

Tambahkan dua **kapasitor elektrolit 63 V** untuk menghaluskan rel. 18 V akan terlalu besar untuk kapasitor kecil 16 V. Pasang satu di antara **IN** dan **GND**, dan satu di antara **OUT** dan **GND**. Kaki panjangnya menuju tegangan yang lebih tinggi. Atur yang di **IN** ke 100 µF dan yang di **OUT** ke 1 µF. Tekan **Jalankan**.

## hint:needs-regulator

Seret sebuah **regulator** dari laci **Komponen** ke papan.

## hint:input-not-wired

Kaki **IN** regulator harus ke rel +.

## hint:ground-not-wired

Kaki **GND** regulator harus ke rel −.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:needs-led

Tambahkan sebuah **LED** setelah kaki **OUT** regulator.

## hint:output-voltage

Keluaran regulator belum benar. Periksa apakah ketiga kakinya tersambung.

## hint:output-low

Hampir tidak ada tegangan yang keluar. Periksa apakah **IN** ada di rel + dan **GND** di rel −.

## hint:output-high

Keluarannya setinggi catu daya. Periksa apakah **OUT** adalah kaki yang memberi daya ke LED.

## hint:led-current

Arus LED belum benar. Apakah resistor diatur ke 1 kΩ?

## hint:led-dark

LED gelap. Apakah arahnya sudah benar, dan tersambung ke kaki **OUT**?

## hint:needs-capacitors

Tambahkan dua **kapasitor**, satu di tiap sisi regulator.

## hint:cap-not-wired

Kaki pendek tiap kapasitor menuju rel −.

## deeper:wasted-heat

Regulator linear membakar apa yang tidak ia pakai. 7805 pada 18 V menurunkan 13 V. Dengan arus 100 mA mengalir, itu 13 × 0,1 = 1,3 W panas. Itu sebabnya penurunan besar membuang energi dan jadi panas.

## deeper:dropout

Regulator butuh masukan sedikit di atas keluarannya agar bekerja. 7805 butuh sekitar 7 V masuk. Regulator low-dropout seperti LM2940, LP2950, dan AMS1117 cukup dengan jauh lebih sedikit.
