## title

Baterai yang kelelahan

## summary

Sebuah paket baterai menyalakan LED. Lihat apa yang terjadi pada nyalanya saat baterai makin habis.

## complete

LED jadi lebih redup saat tegangan turun. Sel dan baterai mulai dengan tegangan penuh lalu perlahan merosot saat dipakai. Semua baterai berperilaku begini: AA, AAA, 18650, LiPo, atau aki asam timbal. Paket itu adalah pasangan + dan − merah yang menyalakan papan.

## step:add-lamp

Paket empat sel **AA** menyalakan papan. Tambahkan **resistor** dan **LED merah**, satu demi satu, dari rel + ke rel −. Atur resistor ke 470 Ω. Taruh kaki panjang LED di dekat resistor. Tekan **Jalankan**.

## step:run-down

Sekarang biarkan baterai habis. Pilih baterai dan atur **Tegangan**-nya ke 4,5 V, seolah hampir kosong. Tekan **Jalankan**. LED jadi lebih redup. Baterai apa pun bisa habis seperti ini, entah **AA**, **LiPo**, atau aki **asam timbal**.

## tip:run-down

Pilih baterai, atur **Tegangan** ke 4,5 V, lalu tekan **Jalankan**.

## hint:needs-resistor

Seret **resistor** dari laci **Komponen** ke papan.

## hint:needs-led

Seret **LED** dari laci **Komponen** ke papan.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepas kabel yang menyambungkannya.

## hint:battery-voltage

Baterai seharusnya memberi sekitar 6 V. Pilih baterai dan periksa apakah **Tegangan**-nya sudah kembali ke nilai awal.

## hint:led-current

Arus LED belum benar. Apakah resistor diatur ke 470 Ω?

## hint:led-dark

LED gelap. Apakah arahnya benar, dengan resistor terpasang seri?

## hint:led-too-bright

Terlalu banyak arus mengalir lewat LED. Apakah resistor diatur ke 470 Ω?

## hint:battery-sag

Pilih baterai dan atur **Tegangan**-nya ke 4,5 V.

## hint:battery-full

Baterai masih penuh. Turunkan **Tegangan**-nya ke 4,5 V.

## hint:led-dimmer

Arus LED belum benar. Apakah resistor masih 470 Ω?

## hint:led-still-bright

LED masih terang. Turunkan **Tegangan** baterai ke 4,5 V.

## deeper:voltage-and-size

Sel-sel bertambah jika kamu menyambungkannya berderet. Setiap AA memberi 1,5 V, jadi empat memberi 6 V dan delapan memberi 12 V. Sel yang lebih besar, seperti D, tetap 1,5 V. Ia hanya bertahan lebih lama karena menyimpan lebih banyak energi.

## deeper:ohms-law

Resistor mendapat tegangan baterai dikurangi 2 V milik LED. Pada 6 V itu 4 V, jadi 4 ÷ 470 menghasilkan sekitar 8,5 mA. Pada 4,5 V jadi 2,5 ÷ 470, sekitar 5 mA.
