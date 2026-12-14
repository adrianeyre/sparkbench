<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DRV2605** adalah chip yang membuat motor getar kecil berdengung dengan berbagai cara. Ia punya 123 efek bawaan, seperti klik, dengung, dan denyut pelan.

Ia berbicara lewat I2C pada alamat 0x5A. Sambungkan SDA dan SCL ke Pin I2C papan, dengan resistor pull-up.

Pilih efek berdasarkan nomornya, muat ke dalam urutannya, lalu kirim GO. Motor pada M+ dan M− memainkannya.

Pakai pustaka Adafruit_DRV2605 di C, atau adafruit_drv2605 di Python.
