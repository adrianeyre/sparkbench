<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**W5500-modulen** ger ett kort trådbundet **Ethernet**. W5500-chippet gör det svåra nätverksarbetet själv; kortet pratar med det via **SPI** (SCK, MOSI, MISO och chipvalet **SCS**), så varje modul på bussen behöver sitt eget CS-stift. Här kopplar kabeln den till **låtsasnätverket**, där ett Program kan be om en adress och skicka webbförfrågningar som aldrig lämnar din webbläsare.

Chippet drivs med **3,3 V**: ge det ström från **3.3V**-stiftet, eller från **5V**, som dess egen regulator sänker. Sätt aldrig 5 V på 3.3V-stiftet. Dess signalstift klarar fint ett 5 V-kort. Den drar ungefär 100 mA, mer än många delar.

Använd Stimulus **Ethernetkabel inkopplad** för att dra ut kabeln: länken går ner och förfrågningar misslyckas. Den passar för väderstationer, dataloggrar och hemstyrningar som är inkopplade i en router.
