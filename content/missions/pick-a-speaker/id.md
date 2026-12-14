## title

Pilih speaker

## summary

Speaker adalah gulungan kawat. Speaker 4 Ω, 8 Ω, atau 16 Ω butuh resistor agar 555 bisa menggerakkannya.

## complete

Speakermu memainkan sebuah nada. Resistor 100 Ω membatasi arus, jadi timer bisa menggerakkan kumparan. Speaker 4 Ω akan menarik arus lebih besar, dan 16 Ω lebih kecil, karena kumparan adalah satu-satunya yang membatasinya. Ukuran speaker mengubah seberapa keras bunyinya, bukan seberapa tinggi nadanya.

## step:add-resistor

Timer 555 sudah siap dan membuat sebuah nada. Tambahkan **resistor** dari keluaran timer (pin 3) ke kolom kosong. Pilih resistor itu dan atur **Hambatan** ke 100 Ω.

## step:add-speaker

Tambahkan **speaker** dari kaki bebas resistor ke rel −. **Speaker (16 Ω)** adalah awal yang bagus. **Speaker (4 Ω)**, **Speaker mini**, atau speaker biasa juga bisa. Kaki + nya ke resistor. Tekan **Jalankan**.

## hint:needs-resistor

Seret **resistor** dari laci **Komponen** dan atur ke 100 Ω.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:resistor-not-on-output

Satu kaki resistor harus satu kolom dengan keluaran timer, pin 3.

## hint:needs-speaker

Seret **speaker** dari laci **Komponen**.

## hint:speaker-not-in-chain

Rantainya harus begini: pin 3, resistor, kaki + speaker, kaki − speaker, rel −.

## hint:keep-running

Biarkan Rangkaian berjalan sedikit lebih lama.

## hint:no-sound

Hampir tidak ada arus yang mengalir di speaker. Periksa kaki speaker dan resistor.

## hint:stuck-on

Arus mengalir terus. Periksa apakah timer punya kapasitornya.

## deeper:coil-and-resistor

Pada DC, speaker hanyalah kumparannya. Resistor 100 Ω dan kumparan 16 Ω terpasang seri, jadi saat keluaran tinggi

$$ I ≈ 4.3 V / (100 + 16) Ω ≈ 37 mA $$

Speaker 4 Ω akan menarik sekitar 41 mA di sini. Resistor melakukan sebagian besar pembatasan, jadi kumparan kecil sendirian akan menarik terlalu banyak arus dari timer.
