## title

Her giriş dinlenmede ne okur?

## summary

Tuş takımları ve giriş modülleri basıldığında bir teli bir yöne çeker. Her birinin dinlenmede ne okuduğunu söyle.

## question:keypad-1x4-rest

Bir 1×4 tuş takımının COM teli − üzerinde. 1. tuşun 5 V’luk bir beslemeye 10 kΩ’luk bir pull-up’ı var. Hiçbir tuşa basılmıyor. K1’deki gerilim nedir?

## explain:keypad-1x4-rest

Hiçbir tuşa basılmadığında K1’i − ile hiçbir şey birleştirmez. Pull-up onu 5 V’ta tutar. Basılan bir tuş onu 0 V’a çekerdi.

## question:keypad-4x4-rest

Bir 4×4 tuş takımında 1. satır, 10 kΩ’luk bir dirençle 5 V’a çekilmiş. 1. sütun − üzerinde. Hiçbir tuşa basılmıyor. R1’deki gerilim nedir?

## explain:keypad-4x4-rest

Her tuş, bir satır ile bir sütun arasında bir anahtardır. Hiçbirine basılmadığında 1. satır 1. sütunla birleşmez. Pull-up R1’i 5 V’ta tutar.

## question:keypad-3x4-rest

Bir 3×4 tuş takımında 2. satır, 10 kΩ’luk bir dirençle 5 V’a çekilmiş. 3. sütun − üzerinde. Hiçbir tuşa basılmıyor. R2’deki gerilim nedir?

## explain:keypad-3x4-rest

Bir tuş, satırını sütunuyla yalnızca basılıyken birleştirir. Dinlenmede pull-up R2’yi 5 V’ta tutar. 6 tuşuna basmak onu 0 V’a çekerdi.

## question:nav-rest

Bir 5 yönlü anahtarın COM’u − üzerinde. UP pininde 5 V’a 10 kΩ’luk bir pull-up var. Kimse itmiyor. UP’taki gerilim nedir?

## explain:nav-rest

UP’ı itmek pinini 0 V’taki COM’a birleştirir. Kimse itmiyor, bu yüzden pull-up pini 5 V’ta tutar.

## question:joystick-centre

Bir joystick modülü 5 V’luk beslemede ve çubuğu ortada. VRx’teki gerilim nedir?

## explain:joystick-centre

Her eksen, çubuğun sürgüsünde olduğu bir potansiyometredir. Ortada sürgü yarı yoldadır, bu yüzden VRx, 5 V’un yarısıdır: 2,5 V.

## question:ad-keypad-rest

Bir AD tuş takımı 5 V’luk beslemede. Hiçbir düğmeye basılmıyor. OUT’taki gerilim nedir?

## explain:ad-keypad-rest

OUT, 2 kΩ üzerinden beslemeye çekilmiş. Hiçbir düğmeye basılmadığında onu aşağı çeken bir şey yoktur, bu yüzden OUT 5 V’ta durur. Her düğme onu kendine özgü daha düşük bir gerilime çekerdi.

## question:encoder-rest

Bir döner enkoder 5 V’luk beslemede. Düğmesi duruyor. CLK pinindeki gerilim nedir?

## explain:encoder-rest

Enkoderin CLK üzerinde 10 kΩ’luk bir pull-up’ı var. Düğme dururken CLK’yı aşağı çeken bir şey olmadığından 5 V okur.
