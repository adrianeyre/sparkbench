<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS3231** er et præcist realtidsur. Ligesom DS1307 holder det styr på dato og tid og fortæller det til et kort over I2C på adresse 0x68, og en CR2032-knapcelle holder det tællende, mens strømmen er slukket. Dets krystal sidder inde i chippen og holdes nøjagtig, når temperaturen ændrer sig, så det kun driver omkring et minut om året.

Det har også et termometer, som læses i kvart grader, og to alarmer. Når en alarms tid kommer, går dens INT/SQW-pin LAV, indtil Programmet nulstiller den, hvilket kan vække et kort eller starte en buzzer. Sat anderledes giver den samme pin i stedet en firkantbølge. 32K-pinnen giver en jævn 32,768 kHz.

Det kører på 3,3 V eller 5 V. Uden sin celle glemmer det tiden ved strømsvigt og siger det: `lostPower()` er sand, indtil et Program stiller tiden igen.

Det passer til nøjagtige ure, vækkeure og loggere, der stempler hver måling med tiden.
