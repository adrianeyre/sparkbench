## title

Pilih optokopler

## summary

Optokopler meneruskan sinyal lewat cahaya, jadi tidak ada kabel di antara kedua sisinya.

## complete

Tombol menyalakan LED kecil di dalam chip. Cahayanya menyalakan transistor di sisi lain, yang menyalakan LED-mu. TLP521, LTV817, 4N25, dan 4N35 semuanya melakukan ini. 4N25 dan 4N35 punya enam Pin, jadi periksa di mana Pin keluarannya.

## step:add-chip

**Tombol tekan** dan resistor 1 kΩ sudah siap di sisi input. Tambahkan chip **optokopler** melintasi celah tengah, di dekat keduanya. Yang mana saja bisa: TLP521, LTV817, 4N25, atau 4N35.

## step:add-led

Tambahkan **resistor** 1 kΩ dan **LED** hijau dari sisi + ke keluaran chip. Tekan **Jalankan** dan tahan tombolnya dengan **Tekan dan tahan**. LED menyala.

## hint:needs-chip

Seret chip optokopler dari laci **Komponen** ke celah tengah.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:needs-led

Seret LED dari laci **Komponen**.

## hint:led-off-when-pressed

LED mati. Tahan tombolnya, dan periksa kaki pendek LED tersambung ke Pin keluaran chip.

## deeper:isolation

Kedua sisi optokopler **terisolasi**: hanya cahaya yang melintasi celah. Itu menjaga sisi yang berisik atau bertegangan tinggi dari merusak sisi yang halus. 4N35 meneruskan arus lebih besar daripada 4N25, untuk arus input yang sama.
