<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ULN2003** berisi tujuh saklar Darlington dalam satu chip. Masing-masing membuat sinyal logika yang lemah bisa menyalakan beban yang jauh lebih besar, dan masing-masing punya dioda flyback bawaan untuk menangkap lonjakan tegangan dari kumparan.

Ini chip 16 pin. Tujuh masukannya ada di pin 1 sampai 7, dengan setiap keluaran tepat di seberang chip dari masukannya. Pin 8 ke ground dan pin 9 ke catu beban, untuk dioda. Setiap keluaran menyambung sisi ground dari bebannya.

Pakai untuk menggerakkan relai, motor stepper kecil, dan untaian LED dari mikrokontroler atau chip logika.
