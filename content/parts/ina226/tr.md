<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INA226**, bir akım ve güç izleyicisidir. Akım, karttaki 0.1 Ω'luk bir şönt direnç üzerinden IN+'dan IN−'ye akar ve çip onun üzerindeki minicik voltajı ölçer (sayım başına 2.5 µV). Ayrıca VBUS üzerindeki voltajı 36 V'a kadar ölçer (sayım başına 1.25 mV) ve gücü bulmak için ikisini çarpar.

Kartın sekiz pini vardır: VCC, GND, SCL, SDA, ALE (uyarı), VBS, IN+ ve IN−. 2.7 V ile 5.5 V arasında çalışır ve geldiği haliyle I2C adresi 0x40'ta yanıt verir; A0 ve A1 lehim pedleri başka adresler seçer. Yükün kendi beslemesini izlemek için VBS'yi IN−'ye bağlayın. Bir okuma, kartın ayarladığı bir sınırı geçince ALE düşük olur.

Pil izleyicileri, güneş enerjili şarj cihazları ve bir projenin ne kadar güç çektiğini ölçmek için uygundur.
