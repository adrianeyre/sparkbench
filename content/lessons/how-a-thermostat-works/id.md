## title

Cara kerja termostat

## summary

Termostat mematikan pemanas saat sudah cukup hangat, dan menyalakannya lagi saat mendingin.

## overview

Pemanas saja akan makin lama makin panas. **Termostat** mencegahnya. Termostat adalah sakelar yang merasakan suhu.

Di dalamnya ada **keping bimetal**: dua logam yang direkatkan. Satu logam memuai lebih banyak daripada yang lain saat panas, jadi keping itu melengkung. Saat melengkung cukup jauh, keping menarik kontak hingga terpisah dan pemanas mati. Saat mendingin, keping lurus lagi dan kontak menutup kembali.

Jadi pemanas berbunyi klik menyala dan mati, dan suhunya tetap dekat dengan **suhu yang diatur**.

## components

- **Listrik PLN**: 230 V arus bolak-balik, dengan fase cokelat dan netral biru.
- **Termostat**: diatur ke 60 °C. Termostat menempel di elemen, jadi merasakan suhunya.
- **Elemen pemanas**: 1000 W. Sendirian, elemen akan mencapai 100 °C.

## circuit

Tekan **Jalankan** lalu pilih elemen pemanas. Lihat suhunya naik.

Sekitar 60 °C termostat terbuka dan elemen sedikit mendingin. Lalu termostat menutup dan elemen memanas lagi. Pilih termostat untuk melihat kontaknya.

Ubah **Suhu yang diatur** ke 40 °C. Sekarang elemen bertahan di sekitar 40 °C.

## maths

Elemen mula-mula memanas dengan cepat, lalu makin lambat. Kalau terus menyala, elemen akan mencapai {{ heater.maxTemperature : °C }}. Setelah waktu t suhunya:

$$ T = T_max − (T_max − 20) / e^(t / τ) $$

τ adalah **waktu pemanasan**-nya, {{ heater.warmUpTime : s }}. Termostat terbuka pada suhu yang diatur ditambah setengah selisih pensaklaran, dan menutup pada suhu itu dikurangi setengahnya:

$$ T_open = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

$$ T_close = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:hysteresis

Selisih antara dua titik pensaklaran disebut **selisih pensaklaran**, atau histeresis. Tanpanya, kontak akan bergetar berkali-kali per detik tepat di suhu yang diatur dan cepat aus. Selisih yang lebih besar berarti lebih sedikit klik tetapi ayunan suhu yang lebih besar. Termostat ruangan memakai sekitar 0,5 °C; termostat oven mungkin 10 °C.
