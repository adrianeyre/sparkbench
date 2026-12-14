<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Radio pellter hir yw'r **modiwl LoRa**. Mae'n defnyddio sglodyn fel yr SX1278 neu'r RFM95, ac yn lledaenu pob pecyn dros fand eang mewn "chirps" sy'n codi, felly gellir dal i glywed signal bach iawn: ychydig gilometrau mewn cefn gwlad agored, o fatri sy'n para am fisoedd. Yn gyfnewid, mae'n araf, gan anfon dim ond ychydig gannoedd o feitiau'r eiliad.

Mae gan y bwrdd wyth Pin: GND, 3.3V, MISO, MOSI, SCK ac NSS ar gyfer SPI, RST i'w ailosod, a DIO0, sy'n mynd yn HIGH pan fydd pecyn wedi'i anfon neu wedi cyrraedd. Mae'n rhedeg ar 3.3 V yn unig. Mae'r radio'n eistedd o dan y tun cysgodi metel, a'r sbring torchog yw ei antena.

Dim ond pan fyddan nhw'n rhannu pedwar peth y mae dau fodiwl LoRa yn clywed ei gilydd: yr amledd (fel 433 MHz), y ffactor lledaenu (7 i 12: uwch yn arafach ond yn cyrraedd ymhellach), lled y band (fel 125 kHz) a'r gair cydamseru (0x12 oni bai bod y ddwy Raglen yn ei newid). Mae'r llyfrgell `LoRa` mewn C a'r modiwl `lora` mewn Python yn eu gosod. Mae'n addas ar gyfer gorsafoedd tywydd, synwyryddion maes a bannau.
