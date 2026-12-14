## title

Pemanggang roti yang melontarkan roti

## summary

Pemutus mematikan pemanggang sekali, saat roti sudah matang, dan tetap mati.

## overview

Pemanggang tidak menjaga rotimu tetap hangat. Pemanggang memanaskannya sekali, berhenti, lalu melontarkannya.

Jadi sakelarnya adalah **pemutus**, bukan termostat biasa. Pemutus terbuka sekali saat sudah cukup panas, dan tetap terbuka. Ia tidak menutup lagi saat pemanggang mendingin. Untuk lembar berikutnya, kamu menekan tuasnya lagi.

Ketel listrik bekerja dengan cara yang sama. Uap mengenai cakram bimetal, yang meloncat dan mematikan ketel.

## components

- **Listrik PLN**: 230 V arus bolak-balik.
- **Termostat**: **Fungsi**-nya **Putus sekali**, pada 150 °C.
- **Elemen pemanas**: 1000 W. Sendirian, elemen akan mencapai 250 °C.

## circuit

Tekan **Jalankan** lalu pilih elemen pemanas. Elemen memanas dengan cepat.

Pada 150 °C pemutus terbuka. Elemen mulai mendingin, dan pemutus tetap terbuka bahkan setelah dingin lagi. Pilih termostat untuk melihat kontaknya.

Tekan **Jalankan** lagi untuk lembar berikutnya.

## maths

Kalau terus menyala, elemen akan mencapai {{ heater.maxTemperature : °C }}. Elemen terputus pada {{ thermostat.setTemperature : °C }}. Waktu yang dibutuhkan:

$$ t = τ × ln((T_max − 20) / (T_max − T_cut)) $$

Dengan waktu pemanasan τ sebesar {{ heater.warmUpTime : s }}, itu sekitar {{ heater.warmUpTime * 0.83 : s }}. Naikkan suhu yang diatur untuk roti yang lebih gosong.

## deeper:real-toasters

Banyak pemanggang sungguhan memakai pengatur waktu, bukan termostat. Kapasitor kecil terisi lewat resistor; saat mencapai tegangan tertentu, elektromagnet melepas tuas dan roti terlontar. Kenop kematangan mengubah resistor, jadi mengubah waktunya. Pemanggang lama memakai keping bimetal dengan elemen kecilnya sendiri.
