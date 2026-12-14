## title

Pilih cakram piezo

## summary

Cakram piezo hampir tidak butuh arus. Timer 555 bisa menggerakkan tweeter piezo atau cakram piezo besar tanpa transistor sama sekali.

## complete

Kedua cakram berbunyi dari keluaran timer. Cakram piezo adalah kristal yang melengkung saat tegangan berubah, jadi ia hampir tidak menarik arus. Cakram besar punya lebih banyak kristal dan memberi nada yang lebih dalam dan lebih keras daripada tweeter.

## step:add-piezo

Timer 555 sudah siap. Pasang **cakram piezo** dari keluaran timer (pin 3) ke rel −. **Tweeter piezo** adalah awal yang bagus. Tekan **Jalankan**.

## step:add-second

Pasang **cakram piezo besar** di samping yang pertama, dengan kakinya di dua kolom yang sama. Kedua cakram berbagi sinyal timer. Tekan **Jalankan**.

## hint:needs-piezo

Seret **cakram piezo**, seperti tweeter piezo, dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:piezo-not-on-output

Kaki + cakram harus sekolom dengan pin 3 timer.

## hint:piezo-not-to-minus

Kaki − cakram harus menuju rel −.

## hint:keep-running

Biarkan Rangkaian berjalan sedikit lebih lama.

## hint:no-sound

Cakram tidak pernah mendapat tegangan tinggi. Periksa bahwa ia berada di pin 3.

## hint:stuck-on

Tegangan cakram tidak pernah turun. Periksa kapasitor timer.

## hint:needs-second

Seret **cakram piezo** kedua dari laci **Komponen**.

## hint:discs-not-parallel

Kedua cakram harus berbagi dua kolom yang sama.

## hint:second-not-to-minus

Kaki − cakram kedua juga harus sampai ke rel −.

## deeper:a-tiny-capacitor

Cakram piezo bertindak seperti kapasitor kecil yang juga melengkung. Cakram besar punya sekitar 60 nF dan tweeter lebih kecil. 555 mengisi dan mengosongkan kapasitansi itu, jadi hanya arus yang sangat kecil mengalir. Itu sebabnya tidak perlu transistor.
