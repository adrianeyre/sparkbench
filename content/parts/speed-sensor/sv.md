<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Den här **hastighetssensorn** är en optisk gaffelsensor med ett pulshjul med 20 springor. En infraröd lysdiod lyser tvärs över gaffeln mot en fototransistor, och en LM393-komparator gör om det till en ren digital signal. När hjulet snurrar går **OUT** hög medan en vinge blockerar ljuset och låg medan en springa släpper igenom det.

Kortet har tre stift: VCC, GND och OUT, och går på 4,5 V till 5,5 V. Hjulet ger **20 pulser per varv**, så ett kort som räknar dem (helst med ett avbrott) kan räkna ut farten: pulser på en sekund ÷ 20 × 60 ger varv per minut.

Den passar för att mäta en robots hjulfart och sträcka, fläktfart och för varvräknare.
