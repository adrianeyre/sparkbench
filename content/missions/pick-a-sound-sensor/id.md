## title

Pilih sensor suara

## summary

Modul sensor suara menaikkan keluarannya saat mendengar bunyi keras. Pakai untuk menyalakan LED saat bertepuk tangan.

## complete

Lampu tepukmu berfungsi. Mikrofon modul mendengarkan, dan OUT menjadi tinggi saat suara melewati levelnya. LED menyala selama OUT tinggi. Sensor ketukan dibuat untuk mendengar ketukan pada permukaan dan justru menarik keluarannya ke bawah, jadi LED-nya akan menyala sebaliknya.

## step:add-module

Tambahkan modul **sensor suara**. **Sensor suara** atau **Modul sensor suara besar** bisa dipakai. VCC-nya ke dekat kabel merah, GND-nya ke dekat kabel hitam, dan OUT-nya ke dekat resistor 330 Ω. Tekan **Jalankan**. Ruangan sepi, jadi LED tetap gelap.

## step:clap

Pilih modul dan turunkan **Keheningan** ke 10 %, seolah ada yang bertepuk tangan. LED menyala.

## tip:clap

Pilih modul, lalu geser **Keheningan** ke bawah saat Rangkaian berjalan.

## hint:needs-module

Seret modul **sensor suara** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:vcc-not-to-plus

VCC modul harus satu kolom dengan kabel merah.

## hint:gnd-not-to-minus

GND modul harus satu kolom dengan kabel hitam.

## hint:out-not-to-led

OUT modul harus satu kolom dengan resistor 330 Ω.

## hint:led-dark

LED menyala, padahal ruangan sepi. Periksa apakah OUT tersambung ke kabel merah.

## hint:led-lit-early

LED menyala, padahal ruangan sepi. Periksa apakah OUT tersambung ke kabel merah.

## hint:led-lit

Arus LED belum tepat.

## hint:too-quiet

LED masih gelap. Pilih modul dan turunkan **Keheningan** ke 10 %.

## deeper:sensitivity-dial

Modul suara sungguhan punya dial kecil yang mengatur seberapa keras suara harus terdengar. Di sini Stimulus **Keheningan** mewakili tingkat suara: keheningan rendah berarti bunyi keras. Sensor suara beralih di 40 %, yang besar di 60 %, dan sensor ketukan di 20 %.
