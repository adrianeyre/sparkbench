<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SCD40**, gerçek karbondioksiti sesle ölçen minicik bir CO₂ algılayıcısıdır: bir ışık darbesi odacığındaki CO₂'yi ısıtır ve minicik bir mikrofon onu duyar (fotoakustik algılama). Ayrıca sıcaklığı ve nemi ölçer ve 400 ile 2000 ppm arası okur.

VIN, GND, SCL ve SDA pinleri olan küçük bir kart üzerindedir ve 0x62 adresinde I2C konuşur; her sözcüğü bir sağlama baytı izler. Periyodik ölçümü başlatın, her 5 saniyede bir yeni bir okuma verir; okumadan önce verinin hazır olup olmadığını sorun.

Yatak odaları ve sınıflar için küçük CO₂ izleyicileri için uygundur.
