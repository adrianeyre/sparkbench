<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TCS3200** adalah sensor warna yang menjawab dengan gelombang persegi pada pin OUT-nya. Makin terang cahaya yang melewati filter terpilih, makin tinggi frekuensinya. Sebuah papan mengukurnya dengan `pulseIn`, dan kamu bisa melihatnya di osiloskop.

Pin S2 dan S3 memilih filter: keduanya rendah untuk merah, rendah dan tinggi untuk biru, tinggi dan rendah untuk clear (tanpa filter), keduanya tinggi untuk hijau. Pin S0 dan S1 menskalakan frekuensi: keduanya rendah mematikan keluaran, lalu 2%, 20%, atau 100% dari kecepatan penuh. OE rendah menyalakan keluaran.

Ia berada di papan persegi dengan chip sensor di tengah dan empat LED putih di sekelilingnya, yang menerangi apa yang ada di depannya. Cocok untuk mesin penyortir warna dan pengikut garis yang membedakan warna.
