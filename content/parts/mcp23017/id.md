<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP23017** menambah enam belas pin lewat I2C, dalam dua port berisi delapan: **GPA0**–**GPA7** dan **GPB0**–**GPB7**. Setiap pin bisa menjadi masukan atau keluaran, dan setiap masukan bisa menyalakan pull-up lemah, jadi tombol ke ground tidak butuh apa-apa lagi.

Keluarannya menggerakkan ke dua arah dan bisa menyalakan LED dari sisi mana pun. **INTA** dan **INTB** memberi tahu papan saat masukan berubah, dan mengingat pin mana yang berubah dan seperti apa port saat itu.

**A0**, **A1**, dan **A2** menentukan alamatnya dari 0x20 sampai 0x27. **RESET** harus ditahan HIGH, atau chip tetap dalam reset dan tidak menjawab apa pun. Ia bekerja dari 1,8 V sampai 5,5 V.

Dipakai untuk panel tombol besar, deretan LED, dan apa pun yang butuh lebih banyak pin daripada yang dimiliki papan.
