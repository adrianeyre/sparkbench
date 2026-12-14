<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADS1115** är en analog-till-digital-omvandlare med 16-bitars resultat. Den mäter vilken som helst av sina fyra ingångar, **A0** till **A3**, mot jord, eller en ingång mot en annan, och skickar resultatet till ett kort via I2C.

En förstärkningsinställning väljer fullt utslag, från ±6,144 V ner till ±0,256 V, så att små spänningar kan mätas noggrant. En ingång kan aldrig gå över matningsspänningen eller under jord, oavsett förstärkning. Den omvandlar 8 till 860 gånger per sekund: ju långsammare, desto mindre brus.

**ADDR** bestämmer adressen: öppen eller till GND ger 0x48, till VDD 0x49, till SDA 0x4A och till SCL 0x4B. **ALRT** kan visa när en avläsning är klar eller går över en gräns. Modulen har egna pull-up-motstånd på SDA och SCL. Den går på 2 V till 5,5 V.

Den används för noggranna avläsningar från sensorer, batterier och bryggor, och för att ge analoga ingångar till kort som saknar dem.
