## title

Lampu gelap dengan op-amp ganda

## summary

Op-amp ganda apa pun bisa berfungsi sebagai pembanding. Pakai satu untuk menyalakan LED saat sensor cahaya melihat kegelapan.

## complete

Lampu gelapmu bekerja. Op-amp tidak punya umpan balik, jadi ia hanya bertanya masukan mana yang lebih tinggi. Saat sisi sensor cahaya naik di atas sisi kenop, keluaran melompat tinggi dan LED menyala. LM358, TL072, NE5532, MCP6002, atau LM2904 semuanya bisa melakukan tugas ini.

## step:add-op-amp

Papan ini berjalan pada 5 V. Tambahkan **op-amp ganda**. **LM358** adalah awal yang bagus. **TL072**, **NE5532**, **MCP6002**, atau **LM2904** juga boleh. Hitung pin dari takik: pin 8 ke kabel merah dan pin 4 ke kabel hitam. Pin 3 (+) di dekat sensor cahaya. Pin 2 (−) di dekat kaki tengah kenop. Tekan **Jalankan**.

## step:add-led

Tambahkan **LED** dari resistor 330 Ω ke kabel hitam. Kaki panjangnya menghadap resistor. Tekan **Jalankan**. Ruangan terang, jadi LED mati. Pilih sensor cahaya dan geser **Tingkat cahaya** turun ke 1 lux.

## hint:needs-op-amp

Seret op-amp ganda dari laci **Komponen**. LM358 adalah pilihan yang bagus.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepas kabel yang menyambungkannya.

## hint:no-power

Pin 8 harus satu kolom dengan kabel merah. Pin 4 harus satu kolom dengan kabel hitam.

## hint:plus-not-on-sensor

Pin 3 (masukan + op-amp pertama) harus satu kolom dengan sensor cahaya.

## hint:minus-not-on-knob

Pin 2 (masukan − op-amp pertama) harus satu kolom dengan kaki tengah kenop.

## hint:led-not-on-output

Resistor dan LED harus membentuk rantai dari pin 1, keluaran, ke kabel hitam. Kaki panjang LED menghadap resistor.

## hint:led-current

LED belum melakukan apa yang seharusnya.

## hint:still-bright

LED gelap. Buat gelap: pilih sensor cahaya dan turunkan **Tingkat cahaya** saat Rangkaian berjalan.

## deeper:low-supply

Semua op-amp ganda di sini punya delapan kaki yang sama, jadi bisa saling ditukar. Tetap periksa catu dayanya. MCP6002 adalah komponen 5,5 V. Ia akan rusak oleh 9 V. Itu sebabnya papan ini berjalan pada 5 V, yang diterima semuanya. MCP6002 juga bisa mengayunkan keluarannya hampir sampai ke setiap rel. LM358 atau LM2904 berhenti sekitar 1,5 V di bawah catu daya.
