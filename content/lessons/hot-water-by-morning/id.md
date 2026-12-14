## title

Air panas di pagi hari

## summary

Sakelar waktu menyalakan pemanas air di malam hari, jadi airnya panas saat kamu bangun.

## overview

Banyak rumah memanaskan air di tangki dengan **elemen celup**: elemen pemanas besar yang terendam di dalam air.

Listrik bisa lebih murah di malam hari. Jadi **sakelar waktu** menyalakan pemanas larut malam dan mematikannya lagi sebelum pagi. Tangki menjaga air tetap panas sampai kamu membutuhkannya.

Sakelar waktu adalah jam dengan kontak. Ia menutup kontak pada **jam nyala** dan membukanya pada **jam mati**, setiap hari.

## components

- **Listrik PLN**: 230 V arus bolak-balik.
- **Sakelar waktu**: nyala setelah 5 detik, mati setelah 25 detik.
- **Elemen pemanas**: 3000 W, seperti elemen celup. Memanaskan air sampai 80 °C.

## circuit

Tekan **Jalankan**. Jam simulasi mulai tengah malam. Di sini setiap detik mewakili waktu yang jauh lebih lama di malam sungguhan.

Selama 5 detik pertama air tetap dingin. Lalu sakelar waktu menutup dan air menjadi panas. Pada detik ke-25 sakelar terbuka dan air mendingin perlahan.

Pilih sakelar waktu lalu ubah jam **Nyala pada** dan **Mati pada**.

## maths

Pemanas menyala selama:

$$ t_on = {{ timer.offTime - timer.onTime : s }} $$

Pemanas 3000 W memakai 3 kW. Dalam energi, itu 3 kWh untuk setiap jam menyala:

$$ E = P × t $$

## deeper:off-peak

Tarif malam mengenakan biaya lebih rendah untuk listrik yang dipakai di malam hari, saat permintaan rendah. Sakelar waktu sering diatur beberapa jam sebelum fajar. Tangki yang berinsulasi baik hanya kehilangan beberapa derajat per hari, jadi air yang dipanaskan pukul 4 pagi masih panas di malam hari. Banyak tangki juga punya termostat, yang mematikan elemen saat air sekitar 60 °C.
