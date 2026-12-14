## title

Pilih inverter Schmitt

## summary

Inverter Schmitt apa pun, sebuah resistor, dan sebuah kapasitor membuat lampu kedip yang stabil.

## complete

Inverter Schmitt membuat sebuah clock. Kapasitor terisi lewat resistor sampai gerbang berbalik, lalu terkosongkan lewat resistor itu sampai gerbang berbalik lagi. 74HCT14, 74LS14, dan CD40106 semuanya bisa begini.

## step:add-chip

Sebuah **LED** kuning sudah siap di keluaran gerbang. Tambahkan chip **inverter Schmitt** di celah tengah, dekat LED. Yang mana saja boleh: 74HCT14, 74LS14, atau CD40106.

## step:add-timing

Tambahkan **resistor** 47 kΩ dari keluaran gerbang kembali ke masukannya. Lalu tambahkan **kapasitor** 10 µF dari masukan ke sisi −, dengan kaki + di masukan. Tekan **Jalankan** dan lihat LED berkedip.

## hint:needs-gate

Seret chip inverter Schmitt dari laci **Komponen** ke celah tengah.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:needs-resistor

Seret sebuah resistor dari laci **Komponen**.

## hint:needs-capacitor

Seret sebuah kapasitor dari laci **Komponen**.

## hint:cap-not-on-input

Kaki + kapasitor harus tersambung ke masukan gerbang (Pin 1).

## hint:cap-minus

Kaki − kapasitor harus tersambung ke sisi −.

## hint:keep-running

Biarkan berjalan beberapa detik supaya kamu bisa melihatnya berkedip.

## hint:never-on

LED belum menyala. Periksa arah pemasangannya, dan apakah chip mendapat daya.

## hint:never-off

LED tetap menyala. Apakah kapasitor diatur ke 10 µF dan resistor ke 47 kΩ, dan apakah resistor menyambungkan keluaran ke masukan?

## deeper:hysteresis

Setiap gerbang Schmitt punya dua tingkat peralihan, dengan celah di antaranya. Celah itu mencegah keluaran bergetar. Itulah yang membuat satu gerbang, satu resistor, dan satu kapasitor bisa membuat denyut yang bersih. Nilai yang lebih besar membuat kedipan lebih lambat.
