## title

Backa en växelmotor

## summary

Ett H-bryggschip, som SN754410 eller L293D, låter en motor snurra åt båda hållen. Två strömbrytare väljer framåt eller bakåt.

## complete

Chippet byter plats på motorns två anslutningar åt dig. Den ena strömbrytaren skickar ström genom motorn åt ena hållet och den andra åt andra hållet. Ett H-bryggschip som SN754410 eller L293D är så de flesta leksaksbilar och robotar backar.

## step:add-driver

Lägg till ett **H-bryggdrivare-chip**. En **SN754410** är en bra början; en **L293D** är likadan inuti. Sätt den tvärs över mittgapet. Dess stift 1, 8 och 16 går vid den röda kabeln och dess stift 4 vid den svarta kabeln. Stift 2 och 7 går till de två strömbrytarna.

## step:add-motor

Lägg till en **växelmotor** mellan chippets stift 3 och 6. Tryck på **Kör**, markera den vänstra strömbrytaren och kryssa i **Slå på**: motorn snurrar framåt.

## step:go-backwards

Slå av den vänstra strömbrytaren. Markera den högra strömbrytaren och kryssa i **Slå på**. Strömmen genom motorn flyter åt andra hållet, så den snurrar bakåt.

## tip:go-backwards

Slå av den vänstra strömbrytaren, markera sedan den högra strömbrytaren och kryssa i **Slå på**.

## hint:needs-driver

Dra en **SN754410** från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:enable-not-high

Stift 1 (enable-stiftet) måste dela kolumn med den röda kabeln.

## hint:power-not-high

Stift 16 måste dela kolumn med den röda kabeln.

## hint:ground-not-low

Stift 4 måste dela kolumn med den svarta kabeln.

## hint:input-not-on-button

Stift 2 måste dela kolumn med den vänstra strömbrytaren.

## hint:needs-motor

Dra en **växelmotor** från lådan **Delar**.

## hint:motor-not-on-out1

Motorns +-ben måste dela kolumn med chippets stift 3.

## hint:motor-not-on-out2

Motorns −-ben måste dela kolumn med chippets stift 6.

## hint:forward-current

Motorn får inte rätt ström än.

## hint:motor-still

Motorn snurrar inte. Markera den vänstra strömbrytaren och kryssa i **Slå på**.

## hint:backward-volts

Motorn snurrar inte bakåt än.

## hint:wrong-way

Motorn snurrar fortfarande framåt. Slå av den vänstra och slå på den högra.

## deeper:the-h

Chippet har fyra strömbrytare runt motorn, ritade som bokstaven H. Slut den uppe till vänster och den nere till höger, så går strömmen åt ena hållet genom motorn. Slut det andra paret, så går den åt andra hållet.

## deeper:two-chips

L293D och SN754410 har samma stift. SN754410 klarar lite mer ström och tappar lite mindre spänning. Så du kan byta den ena mot den andra.
