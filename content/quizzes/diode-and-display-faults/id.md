## title

Dioda dan tampilan yang bermasalah

## summary

Setiap Rangkaian seharusnya berfungsi, tapi ada satu hal yang salah. Temukan.

## question:guard-1n4007

Dioda 1N4007 menjaga LED ini, tapi LED tetap gelap. Apa yang salah?

## hint:guard-1n4007

Lihat garis pada dioda. Ke arah mana seharusnya menghadap?

## explain:guard-1n4007

1N4007 terpasang terbalik, jadi ia menghalangi arus. Garis (katoda) harus menghadap LED, menjauhi baterai.

## question:guard-bat85

Dioda Schottky BAT85 memberi daya ke LED ini, tapi LED tetap gelap. Apa yang salah?

## hint:guard-bat85

Dioda Schottky tetaplah dioda. Ke arah mana garisnya menghadap?

## explain:guard-bat85

BAT85 diputar balik, jadi ia menghalangi arus. Putar kembali dan LED menyala.

## question:zener-backwards

Dioda Zener 5,1 V seharusnya menahan 5,1 V untuk LED, tapi LED tetap gelap. Apa yang salah?

## hint:zener-backwards

Zener menahan tegangannya hanya saat dipasang terbalik: garis menghadap +.

## explain:zener-backwards

Zener terpasang terbalik. Menghadap ke depan, ia bekerja seperti dioda biasa dan hanya menahan 0,7 V, yang terlalu kecil untuk LED. Dipasang terbalik, ia menahan 5,1 V.

## question:anode-common-to-minus

Segmen a pada tampilan anoda bersama dan sebuah LED terpasang seri, dan keduanya seharusnya menyala, tapi tetap gelap. Apa yang salah?

## hint:anode-common-to-minus

Ke mana seharusnya kaki bersama tampilan anoda bersama dipasang?

## explain:anode-common-to-minus

Kaki bersama ada di −, padahal tampilan anoda bersama membutuhkannya di +. Barulah setiap segmen menyala saat ditarik ke − lewat resistornya.

## question:rgb-common-to-minus

Kaki merah LED RGB anoda bersama dan sebuah LED terpasang seri, dan keduanya seharusnya menyala, tapi tetap gelap. Apa yang salah?

## hint:rgb-common-to-minus

Ke mana seharusnya kaki bersama LED RGB anoda bersama dipasang?

## explain:rgb-common-to-minus

Kaki bersama ada di −, padahal LED anoda bersama membutuhkannya di +. Dengan kedua ujung di −, tidak ada arus yang bisa mengalir.

## question:bar-loose

Sebuah segmen bar graph dan sebuah LED terpasang seri, dan keduanya seharusnya menyala, tapi tetap gelap. Apa yang salah?

## hint:bar-loose

Periksa apakah setiap kaki segmen yang menyala satu kolom dengan sebuah Kabel.

## explain:bar-loose

Kaki katoda segmen berada di kolomnya sendiri. Tidak ada yang menyambungkannya ke LED, jadi tidak ada arus yang bisa mengalir melalui segmen.

## question:bridge-ac-open

Penyearah jembatan seharusnya menyalakan LED, tapi LED tetap gelap. Apa yang salah?

## hint:bridge-ac-open

Lihat kedua kaki ~ pada jembatan.

## explain:bridge-ac-open

Satu kaki ~ jembatan tidak tersambung ke catu daya. Jembatan membutuhkan kedua kaki ~ tersambung, kalau tidak tidak ada arus yang bisa mengalir melaluinya.
