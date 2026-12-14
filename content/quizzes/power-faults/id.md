## title

Gangguan daya

## summary

Regulator dan catu yang memberi tegangan salah atau tidak sama sekali. Temukan kesalahannya.

## question:no-input

LED regulator tetap gelap. Kabel mana yang salah?

## hint:no-input

Apakah kaki IN regulator tersambung ke rel +?

## explain:no-input

Kabel ke kaki IN regulator tidak menuju ke mana-mana. Tidak ada tegangan yang sampai ke regulator, jadi tidak ada yang keluar darinya.

## question:no-output

LED tetap gelap, tetapi catunya baik-baik saja. Komponen mana yang salah?

## hint:no-output

Regulator butuh ketiga kakinya terpasang. Kaki mana yang sendirian?

## explain:no-output

Kaki OUT berada di baris tersendiri, jadi tidak ada yang menyambungkannya ke LED. Regulator bekerja, tetapi tegangannya tidak pernah sampai ke beban.

## question:output-short

LED tetap gelap dan regulator menjadi panas. Apa yang salah?

## hint:output-short

Adakah sesuatu yang menyambungkan keluaran regulator langsung ke rel −?

## explain:output-short

Kabel ini menyambungkan keluaran langsung ke rel −. Regulator terhubung singkat, dan menjadi panas karena berusaha mendorong arus melaluinya.

## question:cap-backwards

Kapasitor besar pada masukan regulator menggembung dan rusak. Apa yang salah?

## hint:cap-backwards

Kapasitor elektrolit punya kaki + yang panjang. Ke arah mana ia menghadap?

## explain:cap-backwards

Kapasitor terpasang terbalik. Kapasitor elektrolit hanya tahan sekitar 1 V ke arah sebaliknya, jadi rusak.

## question:supply-too-low

7805 ini seharusnya memberi 5 V, tetapi keluarannya lebih rendah dan LED redup. Komponen mana yang salah?

## hint:supply-too-low

7805 butuh masukan setidaknya 7 V. Berapa yang diterimanya?

## explain:supply-too-low

Catu meja kerja diatur ke 3 V. 7805 butuh sekitar 2 V lebih tinggi dari keluarannya, jadi tidak bisa mencapai 5 V dari itu. Naikkan catu ke 9 V atau lebih.

## question:led-too-much

LED pada baterai berkedip lalu mati. Komponen mana yang salah?

## hint:led-too-much

Periksa nilai resistornya.

## explain:led-too-much

Resistornya hanya 1 Ω. Paket baterai 6 V lalu mendorong arus yang jauh terlalu besar melalui LED, dan LED terbakar. Sekitar 330 Ω sudah tepat.
