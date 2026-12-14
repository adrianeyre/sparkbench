## title

Membaca tegangan baterai

## summary

Modul sensor tegangan memperkecil tegangan baterai agar papan 5 V bisa membacanya. Tambahkan peringatan baterai lemah.

## complete

Pemantau baterai-mu berfungsi. Di dalam modul, dua resistor membagi tegangan baterai dengan lima, jadi 9 V menjadi 1,8 V di Pin S, yang bisa dibaca papan di A0. Program mengalikannya dengan lima untuk mencetak tegangan sebenarnya, dan menyalakan LED saat turun di bawah 7,5 V.

## step:add-led

**Modul sensor tegangan** sudah ada di Meja Kerja, tersambung ke baterai dan ke Pin **A0** papan. Tambahkan **LED** merah dan resistor 220 Ω untuk peringatan. Resistor dari Pin **D13** papan ke kaki panjang LED. Kaki pendek ke dekat kabel hitam. Tekan **Jalankan**. Baterainya baru, jadi LED tetap gelap.

## step:flatten-the-battery

Pilih baterai dan turunkan **Tegangan**-nya ke 6 V, seolah-olah ia hampir habis. Papan mencetak tegangan baru dan LED menyala.

## tip:flatten-the-battery

Pilih baterai, lalu turunkan Pengaturan **Tegangan**-nya saat Rangkaian berjalan.

## hint:needs-led

Seret **LED** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:s-not-on-a0

Kabel S modul harus sampai ke Pin **A0** papan. Sudah tersambung: jangan dipindahkan.

## hint:led-not-on-d13

Resistor dan LED harus membentuk rantai dari Pin **D13** papan ke kabel hitam. Kaki panjang LED menghadap resistor.

## hint:led-dark

LED menyala, padahal baterainya baru. Periksa kaki LED.

## hint:led-lit-early

LED menyala, padahal baterainya baru. Periksa kaki LED.

## hint:no-reading

Papan belum mencetak tegangan apa pun. Tekan **Jalankan** dan tunggu sebentar.

## hint:led-lit

Arus LED belum tepat.

## hint:battery-still-good

LED gelap. Pilih baterai dan turunkan **Tegangan**-nya di bawah 7,5 V.

## deeper:divide-by-five

Dua resistor modul adalah 30 kΩ dan 7,5 kΩ. Yang kecil mengambil seperlima tegangan. Sampai 25 V memberi sampai 5 V di S, jadi modul membaca sampai 25 V pada papan 5 V. Jangan pernah menyambungkan + baterai langsung ke Pin papan.
