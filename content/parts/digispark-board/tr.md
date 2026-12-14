<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Digispark tarzı kart**, sekiz pinli bir çip olan ATtiny85 çevresinde yapılmış minicik bir karttır. USB soketi yoktur: kartın ucu bir USB fişi şeklindedir, bu yüzden doğrudan bir bilgisayara takılır.

P0'dan P5'e altı pini vardır ve seri portu yoktur. Bunun yerine DigiKeyboard kütüphanesi onu bir **USB klavye** yapar: bir Program bilgisayarda yazı yazabilir ve tuşlara basabilir. DigiKeyboard.delay, USB'yi canlı tutarak bekler.

P3 ve P4 USB sinyallerini taşır; P3'te 1.5 kΩ'luk bir pull-up vardır, bu yüzden hiçbir şey bağlı değilken HIGH okur. LED'i P1'dedir. USB'den ya da VIN'e 7–16 V vererek besleyin.
