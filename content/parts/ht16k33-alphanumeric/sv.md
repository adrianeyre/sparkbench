<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Den här displayen har fyra tecken gjorda av **14 segment** vardera. Med 14 segment kan den visa bokstäver såväl som siffror.

Ett HT16K33-chip driver den via I2C. Dess adress är 0x70 till 0x77, inställd med lödbryggor, så upp till åtta kan dela på samma två ledningar.

Den används för korta ord och koder, som ett menynamn eller ett fel.
