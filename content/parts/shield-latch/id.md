<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC595** adalah register geser dengan latch: chip 16 pin yang mengubah tiga pin menjadi delapan keluaran. Kamu mengirim satu byte kepadanya, satu bit demi satu bit. Setiap tepi naik di pin clock (SRCLK) memasukkan pin data (SER), dan tepi naik di pin latch (RCLK) menyalin kedelapan bit ke keluaran QA sampai QH sekaligus.

Pengaktif keluaran (OE) harus rendah agar keluarannya bekerja. QH' meneruskan bit ke 595 kedua, jadi kamu bisa merangkainya.

Di shield motor, ia menyimpan delapan bit arah untuk keempat motor, yang diatur oleh library `AFMotor` di pin 8, 4, dan 12.
