<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **IR-mottagare** fångar upp det osynliga infraröda (IR) ljuset från en fjärrkontroll. Den lyssnar bara efter ljus som flimrar 38 000 gånger i sekunden (38 kHz), så solljus och lampor lurar den inte. Den tar bort flimret och ger dig bara mönstret av skurar.

Det är en liten svart kupol på tre ben. Med kupolen vänd mot dig är benen OUT, GND och VCC, i den ordningen. Den går från 2,7 V till 5,5 V. OUT ligger HÖG och går LÅG så länge varje skur varar, så den är **aktivt låg**.

En fjärrkontroll skickar ett **IR-meddelande** i NEC-koden. Det börjar med en skur på 9 ms och ett uppehåll på 4,5 ms. Sedan kommer 32 bitar: adressen, adressen upp och ner, kommandot och kommandot upp och ner. Korta uppehåll mellan skurar betyder 0 och långa uppehåll betyder 1. Medan en knapp hålls ner skickar fjärrkontrollen en kort upprepningskod i stället.

På Arbetsbänken hör varje IR-mottagare som inte är övertäckt varje IR-meddelande, så du behöver inte rikta någonting. Kryssa i dess Inställning **Övertäckt** för att lägga en hand över den: då hör den ingenting.

Använd den för att styra lampor, robotar och menyer med en fjärrkontroll, eller för att låta ett kort skicka meddelanden till ett annat med en infraröd LED.
