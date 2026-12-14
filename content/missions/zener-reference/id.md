## title

Referensi Zener

## summary

Dioda Zener menahan tegangan yang stabil. Tiap Zener punya nilainya sendiri, seperti 3,3 V, 5,1 V, atau 12 V.

## complete

Zener menahan tegangan stabil di kedua ujungnya, dan resistor mengambil sisa dari 18 V. Tiap Zener menahan angkanya sendiri: yang 3,3 V menahan sekitar 3,3 V, yang 12 V sekitar 12 V. Dioda TVS adalah Zener yang tangguh yang melindungi rangkaian dari lonjakan tegangan.

## step:add-zener

Sumbernya adalah **catu daya DC** yang diatur ke 18 V. Resistor 470 Ω menuju kolom kosong. Tambahkan sebuah **dioda Zener** dari kolom itu ke −, secara terbalik: garisnya menuju resistor. **Zener 5,1 V** adalah awal yang bagus. Zener **3,3 V**, **4,7 V**, **6,2 V**, **9,1 V**, **12 V**, atau **dioda TVS** juga boleh. Tekan **Jalankan**.

## step:add-led

Tambahkan **LED** setelah resistor 1 kΩ. Kaki panjangnya berada di dekat resistor. Tekan **Jalankan**. LED menyala dari tegangan stabil yang dibuat Zener.

## hint:needs-zener

Seret sebuah dioda Zener dari laci **Komponen** ke papan.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:zener-not-to-minus

Ujung polos Zener (anoda) harus tersambung ke rel −.

## hint:zener-not-to-resistor

Garis Zener (katoda) harus berbagi kolom dengan resistor 470 Ω.

## hint:zener-current

Arus Zener belum benar.

## hint:zener-not-holding

Zener tidak menghantar secara terbalik. Garisnya harus menghadap resistor, dan catu daya harus 18 V.

## hint:zener-voltage

Tegangan pada Zener belum benar.

## hint:zener-high

Tegangannya terlalu tinggi. Apakah Zener menghadap arah yang benar?

## hint:needs-led

Seret sebuah LED dari laci **Komponen** ke papan.

## hint:led-not-in-place

LED berjalan dari resistor 1 kΩ ke −, dengan kaki panjang di dekat resistor.

## hint:led-current

Arus LED belum benar.

## hint:led-dark

LED gelap. Apakah arahnya sudah benar?

## hint:supply-not-18

Pilih catu daya dan atur **Tegangan**-nya ke 18 V.

## deeper:zener-share

Jika terbalik, Zener bertindak seperti dioda biasa: menghantar pada sekitar 0,7 V. Jika arahnya benar, ia memblokir sampai tegangan di kedua ujungnya mencapai nilai ratingnya, lalu menghantar kuat dan menahan tegangan itu. Resistor mengambil selisihnya: untuk Zener 5,1 V pada 18 V, resistor 470 Ω mendapat 12,9 V, jadi sekitar 27 mA mengalir.
