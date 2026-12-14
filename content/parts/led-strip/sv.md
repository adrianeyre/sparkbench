<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **RGB-LED-slinga** är en lång, böjlig remsa med färg-LED, var och en inställd på sin egen färg över en datatråd. I Sparkbench kan du välja 8 till 60 LED.

Vid full vit färg tar varje LED upp till 60 mA. En slinga med 60 kan ta 3,6 A, mycket mer än ett korts 5 V-pinne kan ge. En lång slinga behöver en egen matning, med jord ihopkopplad med kortets jord.

Från ett 3,3 V-kort är datasignalen bara precis hög nog för en 5 V-slinga. Det kan fungera, eller så kan färgerna flimra.
