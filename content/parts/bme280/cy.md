<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Gorsaf dywydd fach ar un sglodyn yw'r **BME280**. Mae'n mesur tymheredd, lleithder (faint o anwedd dŵr sydd yn yr aer, fel canran) a gwasgedd aer, sydd hefyd yn rhoi eich uchder uwchlaw lefel y môr.

Mae'n edrych fel y BMP280 ac mae ganddo'r un chwe phin: VCC, GND, SCL, SDA, CSB ac SDO. Mae'n rhedeg ar 3.3 V yn unig. Mae'n siarad I2C ar 0x76 (0x77 gydag SDO yn uchel), neu SPI unwaith y tynnir CSB yn isel. Mae ID ei sglodyn yn wahanol i un y BMP280, felly ni all llyfrgell BMP280 gychwyn BME280, a'r ffordd arall.

Fel y BMP280, mae'n mesur pan ofynnwch (modd gorfodol) neu ar ei ben ei hun bob hyn a hyn (modd arferol), ac mae llyfrgell yn troi ei rifau crai yn unedau go iawn gyda rhifau graddnodi sydd wedi'u storio yn y sglodyn.
