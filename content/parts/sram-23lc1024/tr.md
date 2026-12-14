<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**23LC1024**, bir bellek çipidir: 131072 bayta eşit, 1 Mbit statik RAM. Bir kart içine bayt saklar ve SPI üzerinden onları geri okur. Tüm RAM'ler gibi güç gidince her şeyi unutur.

2.5 V ile 5.5 V arasında çalışan 8 pinli bir çiptir. CS, SCK, SI ve SO onun SPI pinleridir. **HOLD** HIGH'a bağlanmalıdır, yoksa çip duraklar ve saati görmezden gelir. Yazmak için CS'yi LOW çekin ve 0x02, üç baytlık bir adres, sonra veriyi gönderin. Okumak için 0x03 ve adresi gönderin, sonra baytları geri almak için saat darbesi vermeye devam edin. Olağan sıralı modunda adres kendi kendine artar, bu yüzden uzun bir bayt bloğu tek bir mesajda gider.

Küçük bir karta, ses örnekleri, ekran tamponları ya da okuma günlükleri için içindekinden çok daha fazla bellek verir.
