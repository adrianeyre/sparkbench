## title

Ukur LED dengan INA219

## summary

INA219 berada di jalur catu daya dan melaporkan tegangan, arus, dan daya ke sebuah papan. Ukur sebuah LED dengannya.

## complete

Pengukur dayamu bekerja. Seluruh arus LED mengalir melalui resistor shunt kecil di dalam INA219. Chip mengukur tegangan kecil di resistor itu dan menghitung arusnya. Chip memberi tahu papan volt, miliampere, dan miliwatt lewat I2C.

## step:add-meter

Tambahkan **sensor arus dan tegangan INA219**. VCC-nya ke pin **5V** papan dan GND-nya dekat kabel hitam. SDA-nya ke **A4** dan SCL-nya ke **A5**. VIN+ dekat kabel merah dan VIN− ke resistor, sehingga arus LED mengalir melaluinya.

## step:read-power

Tekan **Jalankan** dan buka **Monitor Serial**. Papan mencetak volt, miliampere, dan miliwatt. LED mengambil sekitar 20 mA.

## tip:read-power

Tekan **Jalankan** dan buka **Monitor Serial**.

## hint:needs-meter

Seret **sensor arus dan tegangan INA219** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:vcc-not-to-5v

VCC pengukur harus berbagi kolom dengan pin **5V** papan.

## hint:gnd-not-to-minus

GND pengukur harus berbagi kolom dengan kabel hitam.

## hint:sda-not-on-a4

SDA pengukur harus berbagi kolom dengan pin **A4** papan.

## hint:scl-not-on-a5

SCL pengukur harus berbagi kolom dengan pin **A5** papan.

## hint:vinp-not-to-plus

VIN+ pengukur harus berbagi kolom dengan kabel merah.

## hint:vinm-not-to-load

VIN− pengukur harus berbagi kolom dengan resistor 330 Ω.

## hint:no-reading

Papan belum mencetak pembacaan. Tekan **Jalankan** dan periksa kabel dari pengukur.

## hint:led-lit

Arus LED belum tepat.

## hint:led-not-fed

Tidak ada arus yang sampai ke LED. Pengukur harus berada di antara kabel merah dan resistor.

## deeper:shunt-resistor

INA219 punya resistor shunt 0,1 Ω. 20 mA melalui 0,1 Ω hanya menjatuhkan 2 mV. Penguat chip cukup peka untuk membaca itu, dan mengirim jawabannya sebagai angka lewat I2C. Karena pengukur berada di jalur catu daya, ia harus membawa seluruh arus beban.
