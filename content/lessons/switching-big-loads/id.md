## title

Menyalakan beban besar

## summary

Sinyal kecil menggerakkan relai, dan relai menyalakan beban yang terpisah.

## overview

Sebuah pin atau tombol hanya bisa memberi sedikit arus. Lampu, motor, atau pemanas butuh jauh lebih banyak. Jadi kita memakai **saklar yang dikendalikan rangkaian lain**.

Ada dua cara utama.

- **Transistor** tidak punya bagian yang bergerak. Ia cepat dan kecil. Tetapi arus hanya lewat satu arah, dan ada sedikit penurunan tegangan.
- **Relai** adalah kumparan yang menarik kontak logam. Di dalamnya ada saklar sungguhan. Ia memisahkan beban dari sinyal. Ia lebih lambat, dan berbunyi klik.

Di sini transistor menyalakan kumparan relai. Kontak relai lalu menyalakan lampu-lampunya. Ini menunjukkan kedua gagasan bekerja bersama.

## components

- **Catu daya DC**: 5 V.
- **Tombol tekan**: sinyal kecil.
- **Resistor basis**: 4,7 kΩ.
- **Transistor NPN**: menyalakan kumparan relai.
- **Relai**: kumparan menarik satu kontak. COM adalah kontak tengah. NC tertutup saat diam. NO menutup saat kumparan menyala.
- **Dioda flyback**: dipasang di kumparan, untuk menahan lonjakan.
- **Dua LED**: merah di NC dan hijau di NO. Masing-masing punya resistor 330 Ω.

## circuit

Tekan **Jalankan**. Relai sedang diam, jadi lampu merah menyala.

Tahan tombolnya. Transistor menyala, kumparan mendapat arus, dan kontak berpindah. Merah padam dan hijau menyala.

Lepaskan. Relai turun kembali dan merah menyala lagi. Kamu mungkin melihat dioda menahan lonjakan.

## maths

Tombol hanya perlu membawa arus basis:

$$ I_B = (V − 0.7) / R_B $$

Itu sekitar {{ (supply.voltage - 0.7) / base-resistor.resistance : A }}. Kumparan mengambil jauh lebih banyak, sekitar 70 mA. Transistor menutup selisihnya.

Kontak relai bisa membawa sampai 10 A. Jadi satu tekanan kecil menyalakan beban yang jauh lebih besar daripada yang sanggup dibawa tombol. Rangkaian beban juga punya jalurnya sendiri, terpisah dari kumparan.

## deeper:thyristor

**Tiristor** adalah saklar yang mengunci. Satu denyut kecil menyalakannya, dan ia tetap menyala sampai arusnya berhenti. Ia dipakai untuk beban besar, seperti peredup lampu listrik rumah. Simulator ini belum punya tiristor, jadi di sini relai atau transistor yang bekerja.
