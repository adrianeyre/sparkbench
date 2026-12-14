## title

Searahkan dan haluskan

## summary

Generator fungsi berayun ke dua arah. Penyearah jembatan dan kapasitor mengubahnya menjadi tegangan yang stabil.

## complete

Jembatan membuat ayunan generator mengalir satu arah, dan kapasitor mengisi celah di antara gundukan. Hanya tersisa riak kecil, jadi LED menyala stabil.

## step:add-bridge

Catu dayanya adalah **generator fungsi**. Tegangannya berayun + dan − 50 kali per detik. Tambahkan **penyearah jembatan**. Kedua kaki **~** nya ke kabel merah dan hitam. Kaki **+** nya ke resistor.

## step:add-led

Tambahkan **LED** dari resistor ke kaki **−** jembatan, kaki panjang di dekat resistor. Tekan **Jalankan**. LED menyala, tetapi berkedip sedikit, 100 kali per detik.

## step:add-capacitor

Tambahkan **kapasitor elektrolit** melintasi kaki **+** dan **−** jembatan. Kaki panjangnya, bertanda **+**, ke kaki **+** jembatan. Atur **Kapasitansi**-nya ke 470 µF. Tekan **Jalankan**. Tegangan sekarang tetap tinggi di antara gundukan.

## hint:needs-generator

Catu daya harus berupa generator fungsi. Biarkan apa adanya.

## hint:needs-bridge

Seret penyearah jembatan dari laci **Komponen** ke papan.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:ac-not-joined

Kedua kaki bertanda ~ menerima tegangan yang berayun: satu ke kabel merah, satu ke kabel hitam.

## hint:dc-not-to-resistor

Kaki + jembatan harus satu kolom dengan resistor.

## hint:led-not-in-place

LED dipasang dari resistor ke kaki − jembatan: kaki panjang di dekat resistor.

## hint:keep-running

Biarkan **Jalankan** berjalan sebentar.

## hint:led-dark

LED tetap gelap. Apakah arahnya sudah benar?

## hint:needs-capacitor

Seret kapasitor elektrolit dari laci **Komponen** ke papan.

## hint:capacitor-not-in-place

Kapasitor dipasang melintasi kaki + dan − jembatan, dengan kaki +-nya di dekat kaki + jembatan.

## hint:not-smooth

Tegangan masih turun rendah di antara gundukan. Apakah kapasitor sudah terpasang?

## deeper:ripple

Tanpa kapasitor, keluaran jembatan jatuh ke nol 100 kali per detik. Kapasitor menyimpan muatan pada setiap puncak dan mengembalikannya di celah. Kapasitor yang lebih besar memberi riak yang lebih kecil. Jembatan kehilangan sekitar 1,4 V, karena dua dioda menghantar setiap kali.
