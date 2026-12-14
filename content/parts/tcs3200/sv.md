<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TCS3200** är en färgsensor som svarar med en fyrkantsvåg på sin OUT-pinne. Ju starkare ljuset genom det valda filtret, desto högre frekvens. Ett kort mäter den med `pulseIn`, och du kan titta på den i ett oscilloskop.

Pinnarna S2 och S3 väljer filter: båda låga för rött, låg och hög för blått, hög och låg för klart (inget filter), båda höga för grönt. Pinnarna S0 och S1 skalar frekvensen: båda låga stänger av utgången, därefter 2 %, 20 % eller 100 % av full fart. OE låg slår på utgången.

Den sitter på ett fyrkantigt kort med sensorchipet i mitten och fyra vita LED runt det, som lyser upp det som är framför. Den passar för färgsorteringsmaskiner och linjeföljare som skiljer färger åt.
