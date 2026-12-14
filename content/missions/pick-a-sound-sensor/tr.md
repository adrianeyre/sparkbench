## title

Bir ses sensörü seç

## summary

Ses sensörü modülü yüksek bir ses duyunca çıkışını yükseltir. Alkışta bir LED'i yakıp söndürmek için kullan.

## complete

Alkış ışığın çalışıyor. Modülün mikrofonu dinler ve ses seviyesini geçince OUT yükselir. OUT yüksekken LED yanar. Vurma sensörü bir yüzeye vurulan sesi duymak için yapılmıştır ve bunun yerine çıkışını aşağı çeker, bu yüzden LED'i ters çalışırdı.

## step:add-module

Bir **ses sensörü** modülü ekle. **Ses sensörü** ya da **Büyük ses sensörü modülü** olur. VCC'si kırmızı kablonun yanına, GND'si siyah kablonun yanına, OUT'u da 330 Ω dirençin yanına gider. **Çalıştır**'a bas. Oda sessiz, bu yüzden LED karanlık kalır.

## step:clap

Modülü seç ve **Sessizlik**'i %10'a düşür, sanki biri alkışlamış gibi. LED yanar.

## tip:clap

Modülü seç, sonra Devre çalışırken **Sessizlik**'i aşağı kaydır.

## hint:needs-module

**Parçalar** çekmecesinden bir **ses sensörü** modülü sürükle.

## hint:short-circuit

- ve − taraflar doğrudan birleşmiş. Onları birleştiren kabloyu çıkar.

## hint:vcc-not-to-plus

Modülün VCC'si kırmızı kabloyla aynı sütunu paylaşmalı.

## hint:gnd-not-to-minus

Modülün GND'si siyah kabloyla aynı sütunu paylaşmalı.

## hint:out-not-to-led

Modülün OUT'u 330 Ω dirençle aynı sütunu paylaşmalı.

## hint:led-dark

LED yanıyor ama oda sessiz. OUT'un kırmızı kabloya bağlı olmadığını kontrol et.

## hint:led-lit-early

LED yanıyor ama oda sessiz. OUT'un kırmızı kabloya bağlı olmadığını kontrol et.

## hint:led-lit

LED akımı henüz doğru değil.

## hint:too-quiet

LED hâlâ karanlık. Modülü seç ve **Sessizlik**'i %10'a düşür.

## deeper:sensitivity-dial

Gerçek bir ses modülünde, sesin ne kadar yüksek olması gerektiğini ayarlayan küçük bir kadran vardır. Burada **Sessizlik** uyaranı ses seviyesini temsil eder: düşük sessizlik, yüksek gürültü demektir. Ses sensörü %40'ta, büyük olan %60'ta, vurma sensörü ise %20'de anahtarlar.
