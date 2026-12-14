## title

Mendengarkan dengan headphone

## summary

Earphone dan headphone begitu sensitif sehingga sinyal lemah pun cukup. Sebuah resistor menjaga 555 tetap aman.

## complete

Kamu bisa mendengar nada di headphone-mu. Resistor 1 kΩ menjaga arus tetap rendah, sekitar 5 mA, lebih dari cukup untuk kumparan headphone 16 Ω. Buzzer akan diam dengan arus sekecil itu. Kumparan seringan itu menghasilkan suara bahkan dari dorongan kecil.

## step:add-resistor

Timer 555 sudah siap dan membuat sebuah nada. Tambahkan **resistor** dari keluaran timer (pin 3) ke kolom kosong. Nilainya 1 kΩ sudah pas.

## step:add-phones

Tambahkan **headphone** dari kaki bebas resistor ke rel −. **Earphone** juga boleh. Kaki + ke resistor. Tekan **Jalankan**.

## hint:needs-resistor

Seret **resistor** dari laci **Komponen**. Nilainya 1 kΩ.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepas kabel yang menyambungkannya.

## hint:resistor-not-on-output

Satu kaki resistor harus satu kolom dengan keluaran timer, pin 3.

## hint:needs-phones

Seret **headphone** atau **earphone** dari laci **Komponen**.

## hint:phones-not-in-chain

Rantainya harus begini: pin 3, resistor, kaki + headphone, kaki − headphone, rel −.

## hint:keep-running

Biarkan Rangkaian berjalan sedikit lebih lama.

## hint:no-sound

Hampir tidak ada arus mengalir. Periksa kaki headphone dan resistor.

## hint:stuck-on

Arus mengalir terus. Periksa apakah timer punya kapasitornya.

## deeper:sensitive-coil

Headphone itu 16 Ω dan earphone sekitar 32 Ω. Dengan resistor 1 kΩ arusnya

$$ I ≈ 4.5 V / (1000 + 16) Ω ≈ 4.4 mA $$

Tegangan di headphone hanya sekitar 70 mV. Kumparan seringan itu menggerakkan kerucut mungil, dan itu sudah cukup untuk telingamu.
