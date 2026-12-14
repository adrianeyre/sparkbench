## title

Pilih gerbang empat masukan

## summary

AND empat masukan menyalakan LED hanya ketika keempat saklar menyala.

## complete

AND 4 masukan butuh keempat saklar menyala. Gerbang empat masukan hadir sebagai AND, NAND, OR, dan NOR, dalam seri 74HC dan CD4000.

## step:add-chip

**Saklar DIP** dengan empat saklar sudah siap, semuanya menyala. Tambahkan chip gerbang empat masukan melintasi celah tengah. Misi ini memakai yang AND, yaitu 74HC21. CD4082 adalah gerbang yang sama dalam seri 4000.

## step:add-led

Tambahkan **resistor** 330 Ω dan **LED** hijau dari keluaran chip ke sisi −. Tekan **Jalankan**. Keempat masukan tinggi, jadi LED menyala.

## hint:needs-gate

Seret chip gerbang 4 masukan dari laci **Komponen** ke celah tengah.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:needs-led

Seret LED dari laci **Komponen**.

## hint:led-off-when-it-should-be-on

LED mati. Periksa apakah keempat saklar menyala dan chipnya adalah yang AND (74HC21).

## deeper:unused

Gerbang 4 masukan tidak punya masukan cadangan: keempatnya harus diatur. Pada chip sungguhan, masukan yang dibiarkan menggantung bisa menangkap derau. Selalu jaga setiap masukan tetap tinggi atau rendah.
