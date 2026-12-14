<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS1307** är en realtidsklocka: ett chip som räknar sekunder, minuter, timmar, dagar, månader och år, och talar om datum och tid för ett kort via I2C på adress 0x68. Ett korts egen klocka börjar om från noll varje gång det slås på. Den här fortsätter.

Den sitter på ett litet blått kort med ett fäste för ett CR2032-knappcellsbatteri. Medan kortets ström är på går klockan på VCC. När strömmen försvinner fortsätter den på cellen, så tiden stämmer fortfarande när du slår på igen. Ta ut cellen (stäng av **Knappcell isatt**) så går tiden förlorad vid varje strömavbrott: klockan börjar om, stoppad, på 1 januari 2000, tills ett Program ställer den.

I simulatorn börjar klockan på verkligt datum och verklig tid när Körningen startar, och räknar i Körningens hastighet. Dess SQW-stift kan ge en fyrkantvåg, 1 Hz för ett tickande kolon på en klockskiva. Den behöver cirka 5 V: under 1,25 gånger sin 3 V-cell (cirka 3,75 V) byter den till cellen och slutar svara, så en 3,3 V-matning räcker inte.

Den passar för klockor, timers och dataloggar som måste komma ihåg tiden när de är urkopplade.
