<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ffôn symudol 2G bach ar fwrdd yw'r **SIM800L**. Mae Rhaglen yn anfon **gorchmynion AT** ato dros gyfresol (er enghraifft `AT+CMGS` i anfon neges destun) a gall anfon a darllen **negeseuon testun**, gwneud **galwadau** a defnyddio **GPRS** ar gyfer ceisiadau gwe. Yma mae negeseuon a galwadau'n mynd i'r **ffôn esgus**, a cheisiadau gwe i'r **rhwydwaith esgus**; does dim rhwydwaith go iawn byth yn cael ei ddefnyddio.

Pŵer yw'r rhan anodd. Mae VCC angen **3.4–4.4 V**, fel cell Li-ion neu drawsnewidydd buck, a rhaid iddo roi **pyliau 2 A** bob tro mae'n trawsyrru. All pin 3.3 V bwrdd ddim gwneud hynny, felly mae'r foltedd yn disgyn ac mae'r modiwl yn cael **brownout** ac yn ailgychwyn. **Mae 5 V yn ei niweidio.** Rhowch gynhwysydd mawr (tua 1000 µF) ar draws VCC a GND i helpu gyda'r pyliau.

Mae ei RXD a'i TXD yn rhesymeg **2.8 V**: mae Pinnau bwrdd 3.3 V yn addas iddo; o fwrdd 5 V, dewch â TX i lawr gyda rhannwr. Defnyddiwch yr Ysgogiad **Signal ffôn symudol** i wanhau'r signal; ar 0 all ddim dod o hyd i'r rhwydwaith. Mae'n addas ar gyfer larymau sy'n anfon neges destun atoch chi, switshis o bell a thracwyr ymhell o Wi-Fi.
