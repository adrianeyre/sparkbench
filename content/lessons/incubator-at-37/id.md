## title

Inkubator pada 37 °C

## summary

Telur harus tetap 37 °C agar menetas. Termostat menahan elemen pemanas kecil tepat di sana.

## overview

Induk ayam mengerami telurnya agar tetap sekitar 37 °C. **Inkubator** melakukan hal yang sama dengan elemen pemanas dan termostat.

Elemennya kecil: hanya 100 W. Sendirian, elemen akan memanaskan kotak sampai 60 °C, terlalu panas. Termostat mematikannya sedikit di atas 37 °C dan menyalakannya lagi sedikit di bawahnya.

Selisih pensaklaran termostat juga kecil, 1 °C, jadi telur tetap dalam satu derajat dari 37 °C.

## components

- **Listrik PLN**: 230 V arus bolak-balik.
- **Termostat**: diatur ke 37 °C, dengan selisih pensaklaran 1 °C.
- **Elemen pemanas**: 100 W. Memanas dengan cepat, lalu termostat menahannya.

## circuit

Tekan **Jalankan** lalu pilih elemen pemanas. Elemen memanas sampai 37 °C lalu bertahan di dekatnya.

Pilih termostat dan lihat kontaknya membuka dan menutup. Setiap kali membuka, elemen sedikit mendingin. Setiap kali menutup, elemen memanas lagi.

Perbesar **Selisih pensaklaran** termostat. Suhunya berayun lebih lebar, tetapi kliknya lebih jarang.

## maths

Termostat menahan elemen di antara:

$$ T_low = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

$$ T_high = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

Elemennya {{ heater.power : W }}. Elemen hanya menyala sebagian dari setiap siklus, jadi daya rata-ratanya lebih kecil.

## deeper:duty-cycle

Bagian waktu ketika elemen menyala disebut siklus kerja. Di sekitar 37 °C elemen memanas menuju 60 °C tetapi mendingin menuju 20 °C, jadi elemen menyala sekitar 17 dari 40 bagian: kira-kira 40 % waktu. Daya rata-ratanya sekitar 40 W. Inkubator yang lebih baik memakai pengendali proporsional yang mengatur daya secara halus alih-alih klik nyala dan mati.
