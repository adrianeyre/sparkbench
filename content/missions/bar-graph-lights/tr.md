## title

Çubuk göstergeyi yak

## summary

LED çubuk gösterge, tek bir kasada on LED’dir. Bir seviye göstergesi yapmak için birkaçını yak.

## complete

On segmentten dördü, %40’taki bir gösterge gibi parlar. Her segment kendi direnciyle kendi LED’idir. Bir mikrodenetleyici ya da bir komparatör zinciri, sinyal yükseldikçe daha fazla ya da daha az segment yakabilir.

## step:add-bar

**LED çubuk göstergeyi** kartın ortasına, iki yana yayılacak şekilde ekle. **−** tarafındaki on bacağın hepsini (11 ile 20 arası pinler) siyah kabloya bağla. Bunlar katotlardır. Henüz hiçbir şey yanmaz.

## step:light-two

Kırmızı kablodan **1** ve **2** numaralı segmentlerin bacaklarına (1 ve 2 numaralı pinler) iki **direnç** ekle. **Çalıştır**’a bas. İki segment yanar.

## step:light-four

**3** ve **4** numaralı segmentler için iki **direnç** daha ekle. **Çalıştır**’a bas. Dört segment yanar, tıpkı %40’taki bir gösterge gibi.

## hint:needs-bar

LED çubuk göstergeyi **Parçalar** çekmecesinden karta sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:cathode-not-to-minus

− tarafındaki katot bacaklarını (11 ile 20 arası pinler) siyah kabloya bağla.

## hint:needs-resistors

İki dirence ihtiyacın var. Onları **Parçalar** çekmecesinden sürükle.

## hint:one-not-joined

Bir direnç, 1. segmentin bacağıyla aynı sütunda olmalı.

## hint:two-not-joined

Bir direnç, 2. segmentin bacağıyla aynı sütunda olmalı.

## hint:segment-current

Segmentler henüz güvenli bir akım almıyor.

## hint:dark

Hiç akım akmıyor. Her direnç + ile bir segment bacağını birleştiriyor mu?

## hint:needs-four

Toplam dört dirence ihtiyacın var.

## hint:three-not-joined

Bir direnç, 3. segmentin bacağıyla aynı sütunda olmalı.

## hint:four-not-joined

Bir direnç, 4. segmentin bacağıyla aynı sütunda olmalı.

## hint:more-current

Yeni segmentler güvenli bir akım almıyor.

## hint:more-dark

Yeni bir segment sönük. Her direnç + ile kendi bacağını birleştiriyor mu?

## deeper:ten-leds

n numaralı segmentin anodu n numaralı pinde, katodu 21 − n numaralı pindedir; yani pinler bir halka şeklinde sıralanır. Her segment ayrı bir LED’dir, bu yüzden her birinin kendi direncine ihtiyacı var. 5 V eksi yaklaşık 2 V, 3 V bırakır ve 3 V ÷ 220 Ω segment başına yaklaşık 14 mA eder.
