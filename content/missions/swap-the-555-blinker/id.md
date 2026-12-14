## title

Tukar pengedip 555

## summary

Empat chip 555 yang berbeda melakukan pekerjaan yang sama. Pakai yang mana saja untuk mengedipkan LED.

## complete

LED-mu berkedip. Timer mengisi kapasitor lewat kedua resistor, lalu mengosongkannya lewat satu resistor, dan keluarannya berganti setiap kali. 555, ICM7555, TLC555, atau LMC555 semuanya bisa melakukan pekerjaan ini. Yang CMOS butuh arus jauh lebih kecil.

## step:add-timer

Dua resistor dan sebuah kapasitor sudah siap untuk timer. Tambahkan sebuah **timer 555**. **555** biasa adalah awal yang bagus. **ICM7555**, **TLC555**, atau **LMC555** juga boleh. Pin 1 menuju kabel hitam. Pin 4 dan 8 menuju kabel merah. Pin 2 dan 6 menuju dekat kaki + kapasitor.

## step:add-led

Tambahkan sebuah **LED** dari resistor 470 Ω pada keluaran timer (pin 3) ke kabel hitam. Kaki panjangnya menghadap resistor. Tekan **Jalankan** dan lihat ia berkedip beberapa detik.

## hint:needs-timer

Seret sebuah timer 555 dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:no-power

Pin 8 harus berbagi kolom dengan kabel merah.

## hint:no-ground

Pin 1 harus berbagi kolom dengan kabel hitam.

## hint:threshold-not-on-capacitor

Pin 6 (ambang) harus berbagi kolom dengan kaki + kapasitor.

## hint:trigger-not-on-threshold

Pin 2 (pemicu) harus tersambung ke pin 6 (ambang) dengan sebuah Kabel.

## hint:needs-led

Seret sebuah LED dari laci **Komponen**.

## hint:led-not-on-output

LED harus membentuk rantai dengan resistor 470 Ω, dari keluaran timer (pin 3) ke kabel hitam. Kaki panjangnya berada di dekat resistor.

## hint:keep-running

Biarkan berjalan beberapa detik agar kamu bisa melihatnya berkedip.

## hint:never-on

LED belum pernah menyala. Periksa apakah kaki panjangnya ada di dekat resistor.

## hint:never-off

LED tetap menyala. Periksa kapasitornya dan apakah pin 2 dan 6 tersambung.

## deeper:cmos-timers

555 biasa adalah chip bipolar. ICM7555, TLC555, dan LMC555 adalah CMOS. Mereka menentukan waktu yang sama, dengan hitungan yang sama:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) $$

Di sini hasilnya 1,44 ÷ (21 000 × 0,00001), sekitar 6,9 kedipan per detik. Chip CMOS menarik arus yang sangat kecil, jadi bisa memakai resistor raksasa dan kapasitor kecil untuk waktu yang lambat. Keluarannya juga mengayun sampai ke tegangan catu.
