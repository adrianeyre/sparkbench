<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INA226** är en övervakare för ström och effekt. Strömmen flyter från IN+ till IN− genom ett shuntmotstånd på 0,1 Ω på kortet, och chipet mäter den pyttelilla spänningen över det (2,5 µV per steg). Den mäter också spänningen på VBUS, upp till 36 V (1,25 mV per steg), och multiplicerar dem för att få effekten.

Kortet har åtta stift: VCC, GND, SCL, SDA, ALE (larm), VBS, IN+ och IN−. Det går på 2,7 V till 5,5 V och svarar från början på I2C-adress 0x40; lödplattorna A0 och A1 väljer andra. Koppla VBS till IN− för att övervaka lastens egen matning. ALE går låg när ett värde passerar en gräns som kortet ställer in.

Den passar för batterimätare, solcellsladdare och för att mäta hur mycket effekt ett projekt drar.
