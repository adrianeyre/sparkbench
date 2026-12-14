## title

Pilih sebuah dioda

## summary

Banyak dioda meneruskan arus ke satu arah. Pasang satu di depan LED dan lihat berapa biayanya.

## complete

Dioda membiarkan LED menyala, dan memakai sedikit tegangan baterai. Dioda silikon seperti 1N4004, 1N4007, dan 1N914 memakai sekitar 0,7 V. Dioda Schottky dan dioda germanium memakai lebih sedikit. Jika baterainya terbalik, dioda mana pun akan memblokirnya.

## step:add-diode

Sebuah resistor 470 Ω dan sebuah LED ada di papan. Tambahkan sebuah **dioda** dari kabel merah ke resistor, dengan garisnya menghadap resistor. **1N4007** adalah awal yang bagus. **1N4004**, **1N914**, **UF4007**, **dioda Schottky**, atau **dioda germanium** juga boleh.

## step:light-led

Tambahkan **LED** setelah resistor, dengan kaki panjang di dekat resistor dan kaki pendek ke −. Tekan **Jalankan**. LED menyala, dan dioda memakai sedikit tegangan.

## hint:needs-diode

Seret sebuah dioda dari laci **Komponen** ke papan. Jenis apa saja boleh.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:diode-not-in-place

Dioda harus mengarah dari + ke resistor: garisnya (katoda) di dekat resistor.

## hint:needs-led

Seret sebuah LED dari laci **Komponen** ke papan.

## hint:led-not-in-place

Dioda, resistor, dan LED harus membentuk satu lingkaran: +, dioda, resistor, LED, −.

## hint:led-current

Arus LED belum benar.

## hint:led-dark

LED gelap. Periksa apakah dioda dan LED sudah menghadap arah yang benar.

## hint:diode-drop

Tegangan dioda tidak seperti yang kita harapkan.

## hint:diode-backwards

Dioda tidak menghantar. Garisnya (katoda) harus menghadap resistor, menjauh dari baterai.

## hint:diode-too-much

Dioda memakai tegangan jauh terlalu banyak. Apakah arahnya sudah benar?

## deeper:diode-families

Dioda penyearah silikon (1N4004, 1N4007) memakai sekitar 0,7 V dan dibuat untuk daya. Dioda sinyal kecil (1N914) memakai hampir sama, tetapi beralih lebih cepat. Dioda cepat (UF4007) beralih lebih cepat lagi. Dioda Schottky (1N5822, BAT85) hanya membuang sekitar 0,2 sampai 0,4 V, jadi cocok untuk tegangan rendah. Dioda germanium memakai sekitar 0,3 V. Semuanya memblokir arus yang berbalik arah.
