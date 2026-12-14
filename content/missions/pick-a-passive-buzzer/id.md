## title

Pilih buzzer pasif

## summary

Buzzer pasif tidak punya nada sendiri. Timer 555 memberinya sinyal, dan ia berbunyi pada nada itu.

## complete

Buzzermu memainkan sebuah nada. 555 menghidupkan dan mematikan keluarannya ratusan kali per detik. Buzzer pasif mengikuti sinyal itu, jadi nadanya adalah yang ditentukan timer. Buzzer magnetik dan buzzer piezo mini bekerja dengan cara yang sama, dengan suara dan arus yang berbeda.

## step:add-capacitor

Timer 555 dan kedua resistornya sudah siap. Tambahkan sebuah **kapasitor keramik** dari pin 2 dan 6 timer ke rel −. 100 nF-nya pas.

## step:add-buzzer

Tambahkan sebuah **buzzer pasif** dari keluaran timer (pin 3) ke rel −. **Buzzer magnetik** atau **buzzer piezo mini** juga boleh. Tekan **Jalankan**.

## hint:needs-capacitor

Seret sebuah **kapasitor keramik** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:capacitor-not-on-timer

Satu kaki kapasitor harus berbagi kolom dengan Kabel dari pin 2 dan 6. Kaki lainnya menuju rel −.

## hint:needs-buzzer

Seret sebuah **buzzer pasif** dari laci **Komponen**.

## hint:buzzer-not-on-output

Kaki + buzzer harus berbagi kolom dengan pin 3 timer.

## hint:buzzer-not-to-minus

Kaki − buzzer harus menuju rel −.

## hint:keep-running

Biarkan rangkaian berjalan sedikit lebih lama.

## hint:no-sound

Buzzer tidak pernah mendapat tegangan tinggi. Periksa kapasitornya, dan apakah buzzer ada di pin 3.

## hint:stuck-on

Tegangan buzzer tidak pernah turun. Timer tidak berganti. Periksa kapasitornya.

## deeper:passive-or-active

Buzzer pasif hanyalah koil atau kristal yang bergerak ketika tegangan berubah. Nadanya datang dari sinyal, jadi satu buzzer bisa memainkan banyak nada. Buzzer aktif punya osilatornya sendiri dan selalu memainkan satu nada. Yang pasif lebih murah dibuat, dan butuh sumber sinyal seperti 555 atau tone() sebuah papan.
