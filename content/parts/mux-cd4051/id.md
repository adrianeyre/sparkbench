<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4051** adalah multiplekser analog: saklar putar elektronik dengan delapan posisi. Tiga jalur alamat, A, B, dan C, memilih satu dari kanal 0 sampai 7 dan menghubungkannya ke COM. Sinyal lewat ke dua arah, jadi ia bisa membagi satu pin analog untuk delapan knob atau sensor, atau mengirim satu sinyal ke satu dari delapan tempat.

Ini chip 16 pin yang bekerja dari 3 sampai 18 V antara VDD dan VSS. INH tinggi mematikan semua saklar. VEE adalah tegangan terendah yang boleh dicapai sinyal; ikat ke VSS untuk sinyal antara 0 V dan VDD. Setiap saklar sekitar seratus ohm saat menyala, jadi cocok untuk tegangan dan arus kecil, bukan motor atau lampu terang.

Untuk membaca kanal, setel A, B, dan C ke nomornya dalam biner, tunggu sebentar agar saklar berpindah, lalu baca COM.
