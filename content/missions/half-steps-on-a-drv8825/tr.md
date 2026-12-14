## title

DRV8825 ile yarım adımlar

## summary

Bir DRV8825, M0 pinini yüksek yaptığında daha küçük adımlar atabilir. Onu 5 V’a bağla ve turları say.

## complete

M0’ın yüksek olması DRV8825’i yarım adım kipine alır: 400 adım bir tur eder. Motor daha yumuşak çalışır ve program turları Seri monitör’de saydı. DRV8825, mantık beslemesini motorun 12 V’undan kendisi üretir, bu yüzden VDD teline ihtiyacı yok.

## step:add-driver

Bir **DRV8825 sürücü** ekle. STEP ve DIR pinleri kartın 3 ve 4 numaralı pinlerine gider. VMOT pini kırmızı telin yanına, GND pini siyah telin yanına gider. Dört bobin pini NEMA 17’ye gider.

## step:join-m0

Sürücünün **M0** pininden kartın **5V** pinine bir Kablo ekle. **Çalıştır**’a bas: Seri monitör turları sayar ve motor yarım adımlar atar.

## hint:needs-driver

**Parçalar** çekmecesinden bir **DRV8825 sürücü** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:step-not-on-pin

Sürücünün STEP’i, kartın 3 numaralı pini ile aynı sütunda olmalı.

## hint:dir-not-on-pin

Sürücünün DIR’i, kartın 4 numaralı pini ile aynı sütunda olmalı.

## hint:vmot-not-to-plus

Sürücünün VMOT’u kırmızı telle aynı sütunda olmalı.

## hint:gnd-not-to-minus

Sürücünün GND’si siyah telle aynı sütunda olmalı.

## hint:m0-not-high

Sürücünün M0’ı, bir Kabloyla kartın 5V pinine bağlanmalı.

## hint:motor-current

Motor henüz doğru akımı almıyor.

## hint:motor-still

Motora akım ulaşmıyor. Dört bobin pininin NEMA 17’ye ulaştığını kontrol et.

## hint:no-turns

Tur sayısı henüz 1’e ulaşmadı. Biraz daha çalıştır.

## deeper:m-pins

M0, M1 ve M2 olmak üzere üç pin adım boyutunu seçer. Hepsi düşükse tam adımdır. M0 yüksekse yarım adımdır. Daha fazla pin yüksek olursa çeyrek, sekizde bir, on altıda bir ve otuz ikide bir adımlar elde edilir. Her yarıya bölme, bir tur için iki kat adım verir.
