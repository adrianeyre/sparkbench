## title

Schmitt kapıları ve tamponlar

## summary

Schmitt kapılarının, tamponların ve bir seviye dönüştürücünün çıkışını tahmin et.

## question:not-ls04

5 V'ta bir 74LS04 NOT kapısının girişi düşük ve 1 kΩ'luk bir yükü sürüyor. Yükten yaklaşık ne kadar akım akar?

## explain:not-ls04

Düşük giriş yüksek çıkış verir. 74LS çıkışı, 5 V ile seri 100 Ω gibi davranır, bu yüzden akım 5 V ÷ 1100 Ω, yaklaşık 4,5 mA'dir.

## question:schmitt-hct14

5 V'ta bir 74HCT14 Schmitt NOT kapısının girişi düşük. 10 kΩ'luk bir yükle çıkışındaki gerilim nedir?

## explain:schmitt-hct14

Bir Schmitt NOT kapısı yine de girişini ters çevirir. Düşük giriş yüksek çıkış verir: yaklaşık 5 V.

## question:schmitt-ls14

5 V'ta bir 74LS14 Schmitt NOT kapısının girişi düşük ve 1 kΩ'luk bir yükü sürüyor. Yükten yaklaşık ne kadar akım akar?

## explain:schmitt-ls14

Düşük giriş yüksek çıkış verir. 74LS çıkışının 100 Ω'u ile akım yaklaşık 5 V ÷ 1100 Ω, yani 4,5 mA'dir.

## question:schmitt-cd40106

5 V'ta bir CD40106 Schmitt NOT kapısının girişi düşük. 10 kΩ'luk bir yükle çıkışındaki gerilim nedir?

## explain:schmitt-cd40106

Düşük giriş yüksek çıkış verir: yaklaşık 5 V.

## question:schmitt-nand-hc132

5 V'ta bir 74HC132 Schmitt NAND kapısının iki girişi de düşük. 10 kΩ'luk bir yükle çıkışındaki gerilim nedir?

## explain:schmitt-nand-hc132

NAND, iki giriş de yüksek olmadıkça yüksektir. İkisi de düşük, bu yüzden çıkış 5 V'tur.

## question:schmitt-nand-cd4093

5 V'ta bir CD4093 Schmitt NAND kapısının bir girişi yüksek, bir girişi düşük. 10 kΩ'luk bir yükle çıkışındaki gerilim nedir?

## explain:schmitt-nand-cd4093

Bir giriş düşük, bu yüzden NAND çıkışı yüksektir: yaklaşık 5 V.

## question:buffer-cd4050

5 V'ta bir CD4050 tamponunun girişi bir anahtarla yüksek tutuluyor. 10 kΩ'luk bir yükle çıkışındaki gerilim nedir?

## explain:buffer-cd4050

Bir tampon girişini kopyalar, ama güçlü bir çıkışla. Yüksek giriş yüksek çıkış verir: yaklaşık 5 V.

## question:buffer-hc4050

5 V'ta bir 74HC4050 tamponunun girişi bir anahtarla yüksek tutuluyor ve 1 kΩ'luk bir yükü sürüyor. Yükten yaklaşık ne kadar akım akar?

## explain:buffer-hc4050

Yüksek giriş yüksek çıkış verir. Bu tamponun çıkışı, 5 V ile seri yaklaşık 200 Ω gibi davranır, bu yüzden yük yaklaşık 5 V ÷ 1200 Ω taşır, yani 4,2 mA.

## question:level-shifter-high-side

Bir seviye dönüştürücü 3,3 V'luk bir tarafı ve 5 V'luk bir tarafı birleştirir. Hiçbir şeye basılmazken 5 V tarafının HV1 pinindeki gerilim nedir?

## explain:level-shifter-high-side

Her kanalın iki tarafında da bir pull-up vardır. Onu aşağı çeken bir sinyal yokken HV1, yüksek tarafın 5 V'unda durur.
