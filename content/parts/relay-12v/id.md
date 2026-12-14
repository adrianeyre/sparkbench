<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Relai** adalah saklar yang digerakkan elektromagnet. Yang ini punya kumparan 12 V: saat sekitar 12 V melintasi kumparan, ia menarik lengan logam dan saklarnya berpindah.

Bentuknya kotak kecil dengan dua pin kumparan dan tiga pin saklar: COM (common), NO (normally open) dan NC (normally closed). COM tersambung ke NC saat kumparan mati dan ke NO saat menyala. Kumparan butuh arus lebih besar daripada yang bisa diberikan pin chip, jadi gerakkan lewat transistor, dengan dioda melintasi kumparan untuk menangkap lonjakan saat dimatikan.

Pakai agar rangkaian 12 V bisa menyalakan beban lain yang terpisah dan lebih besar.
