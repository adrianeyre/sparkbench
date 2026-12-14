## title

Menggerakkan solenoid dari sebuah chip

## summary

ULN2803 berisi delapan saklar transistor dan dioda untuk melindunginya. Satu masukan menarik solenoid 12 V.

## complete

Kamu menahan tombol dan solenoid pun tertarik. ULN2803 adalah susunan delapan saklar Darlington. Masing-masing bisa menarik beban besar ke rel −. Pin COM-nya menyambungkan dioda bawaan ke +, jadi lonjakan tegangan solenoid saat mati tertangkap. Kamu tidak butuh dioda tambahan.

## step:add-driver

Tambahkan **chip driver ULN2803**. Letakkan melintasi celah tengah. Pin 1-nya ke resistor 10 kΩ. Pin 9-nya ke kabel hitam. Pin COM-nya, Pin 10, ke kabel merah.

## step:add-solenoid

Tambahkan **solenoid**. Yang **12 V** cocok untuk catu ini. Satu kaki ke kabel merah. Kaki lainnya ke Pin 18 chip. Tekan **Jalankan**, pilih tombol, dan pakai **Tekan dan tahan**: solenoid tertarik.

## hint:needs-driver

Seret **driver ULN2803** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:input-not-on-resistor

Pin 1 harus satu kolom dengan resistor 10 kΩ.

## hint:ground-not-low

Pin 9 harus satu kolom dengan kabel hitam.

## hint:com-not-high

Pin 10 (COM) harus satu kolom dengan kabel merah.

## hint:needs-solenoid

Seret **solenoid** dari laci **Komponen**.

## hint:solenoid-not-to-plus

Satu kaki solenoid harus satu kolom dengan kabel merah.

## hint:solenoid-not-on-chip

Kaki solenoid yang lain harus satu kolom dengan Pin 18 chip.

## hint:solenoid-current

Solenoid belum mendapat arus yang tepat.

## hint:solenoid-off

Solenoid diam. Pilih tombol dan pakai **Tekan dan tahan**. Periksa bahwa Pin 9 dan Pin 10 chip sudah tersambung.

## deeper:arrays-of-switches

ULN2003 berisi tujuh saklar seperti ini dan ULN2803 berisi delapan. Pakai satu untuk beban besar, atau semuanya untuk barisan beban: relai, lampu, atau kumparan motor stepper. Setiap keluaran bisa menyerap sekitar 500 mA.
