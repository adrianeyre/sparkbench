## title

Langkah demi langkah melewati nada

## summary

Sekuenser langkah memainkan nada berikutnya dari delapan nada pada setiap detak jam. Sebuah 555 yang lambat membuat detaknya.

## complete

Sekuenser memainkan nada baru pada setiap detak. Setiap tepi naik pada CLK memajukannya satu langkah, dan setelah delapan ia mulai lagi. 555 menentukan kecepatan: jam yang lebih lambat memainkan lagu yang lebih lambat. Ubah **Pola** untuk mendengar bassline.

## step:add-sequencer

Sebuah jam 555 sudah siap dan berdetak sekitar empat kali per detik. Tambahkan **sekuenser langkah**. Kaki VCC-nya ke kabel merah dan kaki GND-nya ke kabel hitam. Kaki CLK-nya ke keluaran 555, pin 3.

## step:run-it

Tekan **Jalankan**. Setiap detak memainkan nada berikutnya. Lalu pilih sekuenser dan atur **Pola** ke Bassline.

## tip:run-it

Tekan **Jalankan**, lalu pilih sekuenser dan atur **Pola** ke Bassline.

## hint:needs-sequencer

Seret **sekuenser langkah** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:sequencer-power

Kaki VCC sekuenser harus berbagi kolom dengan kabel merah.

## hint:sequencer-ground

Kaki GND sekuenser harus berbagi kolom dengan kabel hitam.

## hint:clock-not-on-output

Kaki CLK harus berbagi kolom dengan keluaran 555, pin 3.

## hint:needs-bassline

Pilih sekuenser dan atur **Pola** ke Bassline.

## hint:keep-running

Biarkan Rangkaian berjalan sedikit lebih lama.

## hint:no-sound

Jam tidak pernah menjadi tinggi. Periksa apakah kaki CLK sekuenser berada di pin 3.

## hint:stuck-on

Jam tidak pernah menjadi rendah. Biarkan Rangkaian berjalan sedikit lebih lama.

## deeper:tempo-from-the-clock

Jam 555 berjalan pada sekitar

$$ f ≈ 1.44 / ((10 kΩ + 2 × 68 kΩ) × 2.2 µF) ≈ 4.5 Hz $$

Jadi sekuenser memainkan sekitar empat nada per detik. Pakai kapasitor yang lebih kecil untuk lagu yang lebih cepat.
