## title

Pilih gerbang XOR

## summary

Chip XOR apa pun menyalakan LED saat kedua tombol berbeda.

## complete

XOR berarti “OR eksklusif”. LED menyala saat tepat satu tombol ditahan. Jika keduanya ditahan, atau tidak ada yang ditahan, LED tetap gelap. 74HCT86 dan CD4070 sama-sama bekerja begini.

## step:add-chip

Dua **tombol tekan** dan resistor 10 kΩ-nya sudah siap. Tambahkan chip **gerbang XOR** melintasi celah tengah, di dekat tombol. Chip XOR apa pun bisa: 74HCT86 atau CD4070.

## step:add-led

Tambahkan **resistor** 330 Ω dan **LED** hijau dari keluaran chip ke sisi −. Tekan **Jalankan** dan tahan hanya tombol pertama. LED menyala.

## hint:needs-gate

Seret chip gerbang dari laci **Komponen** ke celah tengah papan.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:needs-led

Seret LED dari laci **Komponen**.

## hint:led-off-when-it-should-be-on

LED mati. Periksa bahwa chip mendapat daya, bahwa ia berada di tempat petunjuk bayangan menunjukkannya, dan bahwa LED menghadap ke arah yang benar.

## deeper:checking-bits

XOR memberi tahu kapan dua bit berbeda. Komputer memakainya untuk menjumlahkan bit dan untuk memeriksa bahwa dua angka sama: jika setiap keluaran XOR low, angkanya sama.
