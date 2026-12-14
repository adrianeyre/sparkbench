<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **APA102 LED-slinga** är en rad färglysdioder, var och en med sitt eget lilla chip. Till skillnad från en slinga i WS2812B-stil har den två ingångstrådar: **CI**, en klocka, och **DI**, datan. Det gör den till SPI: varje bit läses när klockan tickar, så tidtagningen behöver inte vara exakt och lysdioderna kan uppdateras väldigt snabbt.

En ram börjar med 32 nollbitar. Sedan tar varje lysdiod 32 bitar: en ljusstyrka från 0 till 31, sedan blått, grönt och rött. Den första lysdioden behåller den första ramen och skickar resten vidare.

Långa slingor drar mycket ström, så ge dem en egen 5 V-matning och koppla ihop dess jord med kortets.

Den används för snabba ljuseffekter och displayer som bygger på synens tröghet.
