<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS3231** er en presis sanntidsklokke. Som DS1307 holder den dato og klokkeslett og forteller et kort over I2C på adresse 0x68, og en CR2032-knappcelle holder den i gang når strømmen er av. Krystallet sitter inne i brikken og holdes nøyaktig når temperaturen endrer seg, så den driver bare omtrent ett minutt i året.

Den har også et termometer, lest i kvartgrader, og to alarmer. Når tiden for en alarm kommer, går INT/SQW-pinnen LOW til programmet nullstiller den, noe som kan vekke et kort eller starte en summer. Satt den andre veien gir den samme pinnen en firkantbølge i stedet. 32K-pinnen gir jevne 32,768 kHz.

Den går på 3,3 V eller 5 V. Uten cellen glemmer den tiden ved strømbrudd og sier fra: `lostPower()` er sann til et program stiller tiden på nytt.

Den passer til nøyaktige klokker, vekkerklokker og logger som merker hver måling med klokkeslett.
